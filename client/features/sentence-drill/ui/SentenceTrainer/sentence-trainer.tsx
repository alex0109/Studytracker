"use client";

import { FC, FormEvent, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  LuArrowRight,
  LuBookOpen,
  LuLightbulb,
  LuMessageSquare,
  LuPenLine,
  LuRefreshCw,
  LuSparkles,
  LuTriangleAlert,
} from "react-icons/lu";
import { CorrectionCard, EssayMarkedText, IEssayCorrection, ruleLabelKey } from "@/entities/essay";
import { ISentenceDrillResult, ISentenceTask, SentenceDrillVerdict, SentenceTaskType } from "@/entities/sentence-drill";
import { Button } from "@/shared/radix-ui";
import { EmptyState, SegmentedControl, SpecialCharsBar, Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { isOutOfUnits, useSentenceDrillCard, useSentenceDrillCheck, useSentenceTask } from "../../model/useSentenceDrill";

// Matches the backend SentenceDrillAttempt.MaxAnswerLength
const MAX_CHARS = 400;

const TYPES: SentenceTaskType[] = ["Word", "Rule", "Situation"];

const TYPE_ICONS: Record<SentenceTaskType, typeof LuPenLine> = {
  Word: LuPenLine,
  Rule: LuBookOpen,
  Situation: LuMessageSquare,
};

const PROMPT_KEYS = {
  Word: "sentences.wordPrompt",
  Rule: "sentences.rulePrompt",
  Situation: "sentences.situationPrompt",
} as const;

const VERDICT_STYLES: Record<SentenceDrillVerdict, string> = {
  Correct: "text-emerald-600 dark:text-emerald-400",
  Partly: "text-amber-600 dark:text-amber-400",
  Incorrect: "text-red-600 dark:text-red-400",
  WrongLanguage: "text-sky-700 dark:text-sky-300",
};

const toEssayCorrections = (result: ISentenceDrillResult): IEssayCorrection[] =>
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

interface SentenceTrainerProps {
  initialType?: SentenceTaskType;
  initialLanguage?: string;
  initialRuleCode?: string;
}

// A lighter counterpart to essays: one short answer to a word, a rule, or an everyday situation. The task is issued
// with no AI; only the check uses it. Mistakes are marked like an essay's and each can become a review card
export const SentenceTrainer: FC<SentenceTrainerProps> = ({ initialType, initialLanguage, initialRuleCode }) => {
  const { t } = useTranslation();
  const { nextTask, taskIsPending } = useSentenceTask();
  const { checkDrill, checkDrillIsPending } = useSentenceDrillCheck();
  const { makeCard, makeCardIsPending } = useSentenceDrillCard();

  const [type, setType] = useState<SentenceTaskType>(initialType && TYPES.includes(initialType) ? initialType : "Word");
  const [task, setTask] = useState<ISentenceTask | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<ISentenceDrillResult>();
  const [active, setActive] = useState<string>();
  const [cards, setCards] = useState<Record<number, string>>({});
  // One id per answer: a retry after a timeout is the same check, a new text after "wrong language" a new one
  const [attemptId, setAttemptId] = useState(() => crypto.randomUUID());
  // Bumped to ask for a fresh task without changing the type (next, skip, retry)
  const [loadToken, setLoadToken] = useState(0);

  const shownAt = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  // The rule to seed is honoured only for the first Rule task
  const seedRule = useRef(initialRuleCode);

  // Clears the card and asks for another task; the fetch itself runs in the effect below
  const reset = () => {
    setFailed(false);
    setResult(undefined);
    setActive(undefined);
    setCards({});
    setAnswer("");
    setAttemptId(crypto.randomUUID());
    setTask(undefined);
    setLoadToken((n) => n + 1);
  };

  const changeType = (next: SentenceTaskType) => {
    reset();
    setType(next);
  };

  // A task on mount, when the type changes, and whenever reset() bumps the token. State is set only after the
  // request resolves, so nothing is set synchronously in the effect body
  useEffect(() => {
    let cancelled = false;
    shownAt.current = Date.now();
    nextTask({ type, language: initialLanguage, ruleCode: type === "Rule" ? seedRule.current : undefined })
      .then((issued) => {
        seedRule.current = undefined;
        if (!cancelled) setTask(issued);
      })
      .catch(() => {
        if (!cancelled) {
          setTask(null);
          setFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [type, loadToken, nextTask, initialLanguage]);

  const graded = result && result.verdict !== "WrongLanguage";
  useEffect(() => {
    if (graded) nextButton.current?.focus();
  }, [graded]);

  const language = task?.language;
  const inTarget = !!language && language !== "other";

  const check = async (event: FormEvent) => {
    event.preventDefault();
    const text = answer.trim();
    if (!task || !text || checkDrillIsPending || graded) return;

    try {
      const checked = await checkDrill({
        id: attemptId,
        taskType: task.taskType,
        language: task.language,
        word: task.word,
        translation: task.translation,
        ruleCode: task.ruleCode,
        situationKey: task.situationKey,
        taskText: task.prompt,
        answer: text,
        durationMs: Date.now() - shownAt.current,
      });
      setResult(checked);
    } catch (error) {
      if (isOutOfUnits(error)) setTask(null);
      // Other failures were told in a toast; the same answer can be sent again under the same id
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

  const selector = (
    <SegmentedControl
      label={t("sentences.tabLabel")}
      showLabel={false}
      value={type}
      onChange={changeType}
      options={TYPES.map((value) => {
        const Icon = TYPE_ICONS[value];
        return { value, label: t(`sentences.tabs.${value}`), icon: <Icon aria-hidden /> };
      })}
    />
  );

  // No study language set yet, or a word task with no words to use
  if (task === null) {
    return (
      <div className="flex flex-col gap-4">
        {selector}
        <EmptyState
          icon={type === "Word" ? <LuPenLine aria-hidden /> : <LuBookOpen aria-hidden />}
          title={t(failed ? "sentences.loadError.title" : type === "Word" ? "sentences.noWords.title" : "sentences.noLanguage.title")}
          text={t(failed ? "sentences.loadError.text" : type === "Word" ? "sentences.noWords.text" : "sentences.noLanguage.text")}
          action={
            failed ? (
              <Button variant="outline" onClick={reset}>
                <LuRefreshCw aria-hidden /> {t("sentences.retry")}
              </Button>
            ) : type === "Word" ? (
              <Button variant="outline" onClick={() => changeType("Situation")}>
                {t("sentences.trySituation")}
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href="/account#language">{t("sentences.openSettings")}</Link>
              </Button>
            )
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {selector}

      <motion.section
        key={task?.situationKey ?? task?.word ?? task?.ruleCode ?? "loading"}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="relative flex min-h-[340px] flex-col gap-4 rounded-2xl border-3 border-white bg-neutral-50 p-5 shadow-md md:min-h-[380px] md:p-6 dark:border-neutral-800 dark:bg-neutral-900"
      >
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-1 text-xs font-medium text-violet-700 dark:bg-violet-950 dark:text-violet-300">
          <LuSparkles aria-hidden className="opacity-70" />
          {t(`sentences.tabs.${type}`)}
          {task?.level && <span className="opacity-70">· {task.level}</span>}
        </span>

        {!task ? (
          <div className="flex flex-1 items-center justify-center text-neutral-400">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-1 text-center">
              <span className="text-sm text-neutral-500">{t(PROMPT_KEYS[task.taskType])}</span>
              {task.taskType === "Word" && (
                <>
                  <span lang={inTarget ? language : undefined} className="text-2xl font-bold break-words md:text-3xl">
                    {task.word}
                  </span>
                  {task.translation && <p className="text-sm text-neutral-500">{task.translation}</p>}
                </>
              )}
              {task.taskType === "Rule" && task.ruleCode && (
                <span className="text-xl font-semibold md:text-2xl">{t(ruleLabelKey(task.ruleCode) as "essays.rules.other")}</span>
              )}
              {task.taskType === "Situation" && (
                <p lang={inTarget ? language : undefined} className="text-lg font-medium break-words md:text-xl">
                  {task.prompt}
                </p>
              )}
            </div>

            {!graded ? (
              <form onSubmit={check} className="flex flex-1 flex-col gap-3">
                {result?.verdict === "WrongLanguage" && (
                  <p role="status" className="rounded-xl bg-sky-50 p-3 text-sm text-sky-800 dark:bg-sky-950/50 dark:text-sky-200">
                    {t("flashcards.ai.writeIn", { language: task.languageName })}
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
                  lang={inTarget ? language : undefined}
                  aria-label={t("sentences.inputLabel")}
                  placeholder={t("sentences.placeholder")}
                  disabled={checkDrillIsPending}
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
                  <SpecialCharsBar
                    language={language}
                    onInsert={insert}
                    disabled={checkDrillIsPending}
                    label={t("flashcards.typing.letters")}
                    shiftLabel={t("flashcards.typing.capitals")}
                    className="justify-start"
                  />
                  <span className={cn("shrink-0 text-xs tabular-nums", answer.length >= MAX_CHARS ? "text-red-600" : "text-neutral-400")}>
                    {answer.length}/{MAX_CHARS}
                  </span>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={taskIsPending || checkDrillIsPending}
                    onClick={reset}
                  >
                    <LuRefreshCw aria-hidden /> {t("sentences.skip")}
                  </Button>
                  <Button type="submit" disabled={checkDrillIsPending || !answer.trim()} className="bg-emerald-600 text-white hover:bg-emerald-700">
                    {checkDrillIsPending ? (
                      <>
                        <Spinner /> {t("flashcards.ai.checking")}
                      </>
                    ) : (
                      t("flashcards.typing.check")
                    )}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-1 flex-col gap-3">
                <p aria-live="polite" className={cn("text-center text-lg font-semibold", VERDICT_STYLES[result.verdict])}>
                  {t(`flashcards.ai.verdict.${result.verdict}`)}
                </p>
                {result.comment && <p className="text-center text-sm text-neutral-600 dark:text-neutral-300">{result.comment}</p>}

                {task.taskType === "Word" && result.wordUsed === false && (
                  <p className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
                    <LuTriangleAlert aria-hidden className="shrink-0" /> {t("sentences.wordMissing")}
                  </p>
                )}
                {task.taskType === "Word" && result.wordUsed !== false && result.rightMeaning === false && (
                  <p className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
                    <LuTriangleAlert aria-hidden className="shrink-0" /> {t("sentences.wrongMeaning")}
                  </p>
                )}

                {/* The learner's own text with the red pen on it; plain text, never HTML */}
                <div className="rounded-xl bg-white p-3 text-base leading-relaxed break-words dark:bg-neutral-800">
                  <EssayMarkedText
                    text={result.answer}
                    corrections={corrections}
                    activeId={active}
                    onSelect={(id) => setActive(id === active ? undefined : id)}
                    lang={inTarget ? language : undefined}
                  />
                </div>
                {corrections.length > 0 && !activeCorrection && <p className="text-xs text-neutral-500">{t("flashcards.ai.tapMark")}</p>}
                {activeCorrection && (
                  <CorrectionCard
                    correction={activeCorrection}
                    number={activeIndex + 1}
                    total={corrections.length}
                    lang={inTarget ? language : undefined}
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

                {result.example && (
                  <p className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                    <LuLightbulb aria-hidden className="mt-0.5 shrink-0 text-amber-500" />
                    <span>
                      <span className="font-medium">{t("flashcards.ai.example")}</span>{" "}
                      <span lang={inTarget ? language : undefined}>{result.example}</span>
                    </span>
                  </p>
                )}

                <Button
                  ref={nextButton}
                  onClick={reset}
                  disabled={taskIsPending}
                  className="mt-auto self-end bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  {t("sentences.next")} <LuArrowRight aria-hidden />
                </Button>
              </div>
            )}
          </>
        )}
      </motion.section>
    </div>
  );
};
