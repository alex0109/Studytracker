"use client";

import { FC, FormEvent, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { LuArrowRight, LuLightbulb, LuNotebookPen, LuPenLine, LuSparkles } from "react-icons/lu";
import { EntryTerm, IDictionaryEntryResponse } from "@/entities/dictionary";
import {
  AnswerLanguageEnum,
  FlashcardExerciseEnum,
  IWordCheck,
  IWordCheckResult,
  WordCheckVerdict,
} from "@/entities/flashcard";
import { CorrectionCard, EssayMarkedText, IEssayCorrection } from "@/entities/essay";
import { EXPLANATION_LANGUAGES } from "@/entities/profile";
import { Button } from "@/shared/radix-ui";
import { SegmentedControl, SpecialCharsBar, Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { FlashcardAnswerEnum } from "../../model";
import { isOutOfUnits, useWordCheckCard } from "../../hooks/useWordCheck";

const MAX_CHARS = 300;

interface AiExerciseCardProps {
  entry: IDictionaryEntryResponse;
  exercise: FlashcardExerciseEnum.Sentence | FlashcardExerciseEnum.Definition;
  // The words' language code; none: no letter buttons, and "the word's language" is said in general
  language: string | null | undefined;
  // Where a definition starts, by the learner's level
  definitionLanguage: AnswerLanguageEnum;
  onCheck: (body: IWordCheck) => Promise<IWordCheckResult>;
  // The answer is graded: for the counts and for undo
  onAnswered: (answer: FlashcardAnswerEnum, reviewId: string) => void;
  // No AI units left: this word is typed instead, and the rest of the session too
  onOutOfUnits: () => void;
  onNext: () => void;
}

const ANSWERS: Record<Exclude<WordCheckVerdict, "WrongLanguage">, FlashcardAnswerEnum> = {
  Correct: FlashcardAnswerEnum.Know,
  Partly: FlashcardAnswerEnum.Unsure,
  Incorrect: FlashcardAnswerEnum.DontKnow,
};

const VERDICT_STYLES: Record<WordCheckVerdict, string> = {
  Correct: "text-emerald-600 dark:text-emerald-400",
  Partly: "text-amber-600 dark:text-amber-400",
  Incorrect: "text-red-600 dark:text-red-400",
  WrongLanguage: "text-sky-700 dark:text-sky-300",
};

const toEssayCorrections = (result: IWordCheckResult): IEssayCorrection[] =>
  result.corrections.map((x) => ({
    id: String(x.index),
    start: x.start,
    end: x.end,
    original: x.original,
    suggestion: x.correction,
    explanation: x.explanation,
    category: x.category,
    ruleCode: x.ruleCode,
    severity: x.severity,
    questionId: x.questionId,
  }));

// "Write a sentence with the word" or "Explain the word": AI checks it, the mistakes are marked like an essay's,
// and each mark can become a card. An answer in another language is not graded: the learner writes it again
export const AiExerciseCard: FC<AiExerciseCardProps> = ({
  entry,
  exercise,
  language,
  definitionLanguage,
  onCheck,
  onAnswered,
  onOutOfUnits,
  onNext,
}) => {
  const { t } = useTranslation();
  const isSentence = exercise === FlashcardExerciseEnum.Sentence;
  const [answerLanguage, setAnswerLanguage] = useState(isSentence ? AnswerLanguageEnum.Target : definitionLanguage);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<IWordCheckResult>();
  const [pending, setPending] = useState(false);
  const [active, setActive] = useState<string>();
  const [cards, setCards] = useState<Record<number, string>>({});
  // One id per answer: a retry after a timeout is the same check, a new text after "wrong language" a new one
  const [attemptId, setAttemptId] = useState(() => crypto.randomUUID());
  const shownAt = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const { makeCard, makeCardIsPending } = useWordCheckCard();

  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  const graded = result && result.verdict !== "WrongLanguage";
  useEffect(() => {
    if (graded) nextButton.current?.focus();
  }, [graded]);

  const wordLanguage =
    EXPLANATION_LANGUAGES.find((x) => x.code === language)?.name ?? t("flashcards.ai.wordLanguage");
  const writesInTarget = isSentence || answerLanguage === AnswerLanguageEnum.Target;

  const check = async (event: FormEvent) => {
    event.preventDefault();
    const text = answer.trim();
    if (!text || pending || graded) return;

    setPending(true);
    try {
      const checked = await onCheck({
        id: attemptId,
        entryId: entry.id,
        exercise,
        language: answerLanguage,
        answer: text,
        durationMs: Date.now() - shownAt.current,
      });
      setResult(checked);
      if (checked.verdict !== "WrongLanguage" && checked.review) onAnswered(ANSWERS[checked.verdict], checked.review.id);
    } catch (error) {
      if (isOutOfUnits(error)) onOutOfUnits();
      // Other failures were told in a toast; the same answer can be sent again under the same id
    } finally {
      setPending(false);
    }
  };

  // Written in another language: write it again, as a new answer
  const again = () => {
    setResult(undefined);
    setAttemptId(crypto.randomUUID());
    requestAnimationFrame(() => input.current?.focus());
  };

  const insert = (letter: string) => {
    const field = input.current;
    const start = field?.selectionStart ?? answer.length;
    const end = field?.selectionEnd ?? answer.length;
    setAnswer((answer.slice(0, start) + letter + answer.slice(end)).slice(0, MAX_CHARS));
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(start + letter.length, start + letter.length);
    });
  };

  const corrections = result ? toEssayCorrections(result) : [];
  const activeIndex = corrections.findIndex((x) => x.id === active);
  const activeCorrection = activeIndex >= 0 ? corrections[activeIndex] : undefined;

  const toCard = async (index: number) => {
    if (!result) return;
    try {
      const made = await makeCard({ attemptId: result.id, index });
      setCards((prev) => ({ ...prev, [index]: made.questionId }));
    } catch {
      // Told in a toast
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      aria-labelledby={`ai-${entry.id}`}
      className="relative flex min-h-[340px] flex-col gap-4 rounded-2xl border-3 border-white bg-neutral-50 p-5 shadow-md md:min-h-[380px] md:p-6 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-1 text-xs font-medium text-violet-700 dark:bg-violet-950 dark:text-violet-300">
        {isSentence ? <LuPenLine aria-hidden /> : <LuNotebookPen aria-hidden />}
        {t(isSentence ? "flashcards.ai.sentenceBadge" : "flashcards.ai.definitionBadge")}
        <LuSparkles aria-hidden className="opacity-70" />
      </span>

      <div className="flex flex-col items-center gap-1 text-center">
        <span id={`ai-${entry.id}`} className="text-sm text-neutral-500">
          {t(isSentence ? "flashcards.ai.sentencePrompt" : "flashcards.ai.definitionPrompt")}
        </span>
        <EntryTerm term={entry.term} article={entry.article} className="text-2xl font-bold break-words md:text-3xl" />
        {isSentence && <p className="text-sm text-neutral-500">{entry.translation}</p>}
      </div>

      {!graded ? (
        <form onSubmit={check} className="flex flex-col gap-3">
          {!isSentence && (
            <SegmentedControl
              label={t("flashcards.ai.answerLanguage")}
              size="sm"
              value={answerLanguage}
              onChange={setAnswerLanguage}
              options={[
                { value: AnswerLanguageEnum.Native, label: t("flashcards.ai.native") },
                { value: AnswerLanguageEnum.Target, label: wordLanguage },
              ]}
            />
          )}

          {result?.verdict === "WrongLanguage" && (
            <p role="status" className="rounded-xl bg-sky-50 p-3 text-sm text-sky-800 dark:bg-sky-950/50 dark:text-sky-200">
              {t("flashcards.ai.writeIn", { language: writesInTarget ? wordLanguage : t("flashcards.ai.nativeLanguage") })}
              {result.comment ? ` ${result.comment}` : ""}
            </p>
          )}

          <textarea
            ref={input}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value.slice(0, MAX_CHARS));
              if (result) again();
            }}
            maxLength={MAX_CHARS}
            rows={3}
            autoFocus
            spellCheck={false}
            lang={writesInTarget && language && language !== "other" ? language : undefined}
            aria-label={t(isSentence ? "flashcards.ai.sentenceLabel" : "flashcards.ai.definitionLabel")}
            placeholder={t(isSentence ? "flashcards.ai.sentencePlaceholder" : "flashcards.ai.definitionPlaceholder")}
            disabled={pending}
            onKeyDown={(e) => {
              // Enter checks, Shift+Enter is a new line
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            className="w-full resize-none rounded-xl border-2 border-neutral-200 bg-white px-4 py-3 text-base outline-none
              focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-neutral-400"
          />
          <div className="flex items-start justify-between gap-3">
            {writesInTarget ? (
              <SpecialCharsBar
                language={language}
                onInsert={insert}
                disabled={pending}
                label={t("flashcards.typing.letters")}
                shiftLabel={t("flashcards.typing.capitals")}
                className="justify-start"
              />
            ) : (
              <span />
            )}
            <span className={cn("shrink-0 text-xs tabular-nums", answer.length >= MAX_CHARS ? "text-red-600" : "text-neutral-400")}>
              {answer.length}/{MAX_CHARS}
            </span>
          </div>
          <Button type="submit" disabled={pending || !answer.trim()} className="mt-auto bg-emerald-600 text-white hover:bg-emerald-700">
            {pending ? (
              <>
                <Spinner /> {t("flashcards.ai.checking")}
              </>
            ) : (
              t("flashcards.typing.check")
            )}
          </Button>
        </form>
      ) : (
        <div className="flex flex-1 flex-col gap-3">
          <p aria-live="polite" className={cn("text-center text-lg font-semibold", VERDICT_STYLES[result.verdict])}>
            {t(`flashcards.ai.verdict.${result.verdict}`)}
          </p>
          {result.comment && <p className="text-center text-sm text-neutral-600 dark:text-neutral-300">{result.comment}</p>}

          {/* The learner's own text with the red pen on it; plain text, never HTML */}
          <div className="rounded-xl bg-white p-3 text-base leading-relaxed break-words dark:bg-neutral-800">
            <EssayMarkedText
              text={result.answer}
              corrections={corrections}
              activeId={active}
              onSelect={(id) => setActive(id === active ? undefined : id)}
              lang={writesInTarget && language && language !== "other" ? language : undefined}
            />
          </div>
          {corrections.length > 0 && !activeCorrection && (
            <p className="text-xs text-neutral-500">{t("flashcards.ai.tapMark")}</p>
          )}
          {activeCorrection && (
            <CorrectionCard
              correction={activeCorrection}
              number={activeIndex + 1}
              total={corrections.length}
              onPrevious={activeIndex > 0 ? () => setActive(corrections[activeIndex - 1].id) : undefined}
              onNext={activeIndex < corrections.length - 1 ? () => setActive(corrections[activeIndex + 1].id) : undefined}
              actions={
                <Button
                  size="sm"
                  variant="outline"
                  disabled={makeCardIsPending || !!cards[activeIndex] || !!activeCorrection.questionId}
                  onClick={() => toCard(activeIndex)}
                >
                  {cards[activeIndex] || activeCorrection.questionId ? t("flashcards.ai.cardDone") : t("flashcards.ai.makeCard")}
                </Button>
              }
            />
          )}

          {result.missing && (
            <p className="text-sm text-neutral-600 dark:text-neutral-300">
              <span className="font-medium">{t("flashcards.ai.missing")}</span> {result.missing}
            </p>
          )}
          {result.modelDefinition && (
            <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
              <p className="font-medium">{t("flashcards.ai.modelDefinition")}</p>
              <p className="break-words">{result.modelDefinition}</p>
            </div>
          )}
          {result.example && (
            <p className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-300">
              <LuLightbulb aria-hidden className="mt-0.5 shrink-0 text-amber-500" />
              <span>
                <span className="font-medium">{t("flashcards.ai.example")}</span>{" "}
                <span lang={language && language !== "other" ? language : undefined}>{result.example}</span>
              </span>
            </p>
          )}

          <Button ref={nextButton} onClick={onNext} className="mt-auto self-end bg-emerald-600 text-white hover:bg-emerald-700">
            {t("flashcards.typing.next")} <LuArrowRight aria-hidden />
          </Button>
        </div>
      )}
    </motion.section>
  );
};
