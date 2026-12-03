"use client";

import { FC, FormEvent, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { LuArrowRight, LuKeyboard } from "react-icons/lu";
import { IDictionaryEntryResponse } from "@/entities/dictionary";
import { ExerciseVerdictEnum, IFlashcardReviewResponse, IFlashcardTypingResult } from "@/entities/flashcard";
import { Button } from "@/shared/radix-ui";
import { SpecialCharsBar, Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { FlashcardAnswerEnum } from "../../model";

interface TypingCardProps {
  entry: IDictionaryEntryResponse;
  // The words' language: its letters get buttons. None: no buttons
  language: string | null | undefined;
  onCheck: (reviewId: string, answer: string, durationMs: number) => Promise<IFlashcardTypingResult>;
  onTakeBack: (reviewId: string) => Promise<IFlashcardReviewResponse>;
  // The answer is saved: for the counts and for undo
  onAnswered: (answer: FlashcardAnswerEnum, reviewId: string) => void;
  onNext: () => void;
}

const ANSWERS: Record<ExerciseVerdictEnum, FlashcardAnswerEnum> = {
  [ExerciseVerdictEnum.Correct]: FlashcardAnswerEnum.Know,
  [ExerciseVerdictEnum.Almost]: FlashcardAnswerEnum.Unsure,
  [ExerciseVerdictEnum.Wrong]: FlashcardAnswerEnum.DontKnow,
};

const VERDICT_STYLES: Record<ExerciseVerdictEnum, string> = {
  [ExerciseVerdictEnum.Correct]: "text-emerald-600 dark:text-emerald-400",
  [ExerciseVerdictEnum.Almost]: "text-amber-600 dark:text-amber-400",
  [ExerciseVerdictEnum.Wrong]: "text-red-600 dark:text-red-400",
};

// The right answer, with the letters that were missed or mistyped marked
const Expected: FC<{ text: string; highlight: number[] }> = ({ text, highlight }) => {
  const marked = new Set(highlight);
  return (
    <span className="text-2xl font-bold break-words md:text-3xl">
      {[...text].map((char, index) =>
        marked.has(index) ? (
          <mark key={index} className="rounded bg-amber-200 px-0.5 text-inherit dark:bg-amber-700/60">
            {char === " " ? " " : char}
          </mark>
        ) : (
          <span key={index}>{char}</span>
        ),
      )}
    </span>
  );
};

// "Type the word": the translation is shown, the word is typed. Small slips are "almost", and a wrong
// verdict the learner disagrees with can be counted as known, only for their own schedule
export const TypingCard: FC<TypingCardProps> = ({ entry, language, onCheck, onTakeBack, onAnswered, onNext }) => {
  const { t } = useTranslation();
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<IFlashcardTypingResult>();
  const [takenBack, setTakenBack] = useState(false);
  const [pending, setPending] = useState(false);
  // One id for every retry of this check: the server records it once
  const [reviewId] = useState(() => crypto.randomUUID());
  // Set when the card shows up, for the answer's time
  const shownAt = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  // Next takes Enter once there is a verdict, and again once the answer is counted
  useEffect(() => {
    if (result) nextButton.current?.focus();
  }, [result, takenBack]);

  const check = async (event: FormEvent) => {
    event.preventDefault();
    if (pending || result) return;

    setPending(true);
    try {
      const checked = await onCheck(reviewId, answer, Date.now() - shownAt.current);
      setResult(checked);
      onAnswered(ANSWERS[checked.verdict], checked.review.id);
    } catch {
      // Told in a toast; the same answer can be sent again
    } finally {
      setPending(false);
    }
  };

  const takeBack = async () => {
    if (!result || pending) return;

    setPending(true);
    try {
      const review = await onTakeBack(result.review.id);
      setTakenBack(true);
      onAnswered(FlashcardAnswerEnum.Know, review.id);
    } catch {
      // Told in a toast
    } finally {
      setPending(false);
    }
  };

  // A letter goes where the cursor is, replacing what is selected
  const insert = (letter: string) => {
    const field = input.current;
    const start = field?.selectionStart ?? answer.length;
    const end = field?.selectionEnd ?? answer.length;
    setAnswer(answer.slice(0, start) + letter + answer.slice(end));
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(start + letter.length, start + letter.length);
    });
  };

  const verdict = takenBack ? ExerciseVerdictEnum.Correct : result?.verdict;
  const reason = result && !takenBack && result.reason !== "Exact" ? t(`flashcards.typing.reason.${result.reason}`) : "";

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      aria-labelledby={`typing-${entry.id}`}
      className="relative flex min-h-[340px] flex-col gap-4 rounded-2xl border-3 border-white bg-neutral-50 p-5 shadow-md md:min-h-[380px] md:p-6 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-700 dark:bg-sky-950 dark:text-sky-300">
        <LuKeyboard aria-hidden /> {t("flashcards.typing.badge")}
      </span>

      <div className="flex flex-col items-center gap-1 text-center">
        <span id={`typing-${entry.id}`} className="text-sm text-neutral-500">
          {entry.article ? t("flashcards.typing.promptWithArticle") : t("flashcards.typing.prompt")}
        </span>
        <p className="text-2xl font-bold break-words md:text-3xl">{entry.translation}</p>
        {entry.exampleTranslation && (
          <p className="text-sm text-neutral-500 italic break-words">{entry.exampleTranslation}</p>
        )}
      </div>

      {!result ? (
        <form onSubmit={check} className="flex flex-col gap-3">
          <input
            ref={input}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={200}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            lang={language && language !== "other" ? language : undefined}
            aria-label={t("flashcards.typing.inputLabel")}
            placeholder={t("flashcards.typing.placeholder")}
            disabled={pending}
            className="h-12 w-full rounded-xl border-2 border-neutral-200 bg-white px-4 text-center text-lg outline-none
              focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-neutral-400"
          />
          <SpecialCharsBar
            language={language}
            onInsert={insert}
            disabled={pending}
            label={t("flashcards.typing.letters")}
            shiftLabel={t("flashcards.typing.capitals")}
          />
          <Button type="submit" disabled={pending} className="mt-auto bg-emerald-600 text-white hover:bg-emerald-700">
            {pending && <Spinner />} {t("flashcards.typing.check")}
          </Button>
        </form>
      ) : (
        <div className="flex flex-1 flex-col items-center gap-2 text-center">
          <p aria-live="polite" className={cn("text-lg font-semibold", verdict && VERDICT_STYLES[verdict])}>
            {takenBack ? t("flashcards.typing.takenBack") : t(`flashcards.typing.verdict.${result.verdict}`)}
          </p>
          {reason && <p className="text-sm text-neutral-600 dark:text-neutral-300">{reason}</p>}
          <Expected text={result.expected} highlight={takenBack ? [] : result.highlight} />
          {result.hint && <p className="text-sm text-neutral-500">{t(`flashcards.typing.hint.${result.hint}`)}</p>}
          {answer.trim() && result.verdict !== ExerciseVerdictEnum.Correct && (
            <p className="text-sm text-neutral-500">
              {t("flashcards.typing.yours")} <span className={cn(!takenBack && "line-through decoration-red-400")}>{answer.trim()}</span>
            </p>
          )}
          {takenBack && <p className="text-xs text-neutral-500">{t("flashcards.typing.takenBackNote")}</p>}

          <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-3 pt-2">
            {result.verdict === ExerciseVerdictEnum.Wrong && !takenBack && answer.trim() ? (
              <Button variant="ghost" size="sm" disabled={pending} onClick={takeBack}>
                {pending && <Spinner />} {t("flashcards.typing.iWasRight")}
              </Button>
            ) : (
              <span />
            )}
            <Button ref={nextButton} onClick={onNext} disabled={pending} className="bg-emerald-600 text-white hover:bg-emerald-700">
              {t("flashcards.typing.next")} <LuArrowRight aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </motion.section>
  );
};
