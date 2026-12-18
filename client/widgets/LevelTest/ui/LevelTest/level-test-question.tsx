"use client";

import { FC, Fragment, useEffect, useState } from "react";
import { LuArrowRight, LuRotateCcw } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { DONT_KNOW, ILevelTestState } from "@/entities/level-test";

interface LevelTestQuestionProps {
  state: ILevelTestState;
  onAnswer: (itemId: string, choice: number) => void;
  isAnswering: boolean;
  answerFailed: boolean;
  onRestart: () => void;
}

const LETTERS = ["A", "B", "C", "D"];

// "___" in a stem is the gap to fill: drawn as a line, read out as "gap"
const Stem: FC<{ stem: string; gapLabel: string }> = ({ stem, gapLabel }) => {
  const parts = stem.split("___");
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {part}
          {index < parts.length - 1 && (
            <span
              role="img"
              aria-label={gapLabel}
              className="mx-1 inline-block w-16 translate-y-1 border-b-2 border-neutral-400 dark:border-neutral-500"
            />
          )}
        </Fragment>
      ))}
    </>
  );
};

// One question on the screen: pick an option (or "I don't know"), then go on. Keys 1–4 pick, Enter goes on
export const LevelTestQuestion: FC<LevelTestQuestionProps> = ({ state, onAnswer, isAnswering, answerFailed, onRestart }) => {
  const { t } = useTranslation();
  const question = state.question!;
  const [choice, setChoice] = useState<number>();
  const [confirmRestart, setConfirmRestart] = useState(false);
  const number = state.answered + 1;
  // The end comes between the minimum and the maximum, so the bar fills towards the maximum
  const progress = Math.min(100, (state.answered / state.maxQuestions) * 100);

  const submit = (value: number | undefined) => {
    if (value === undefined || isAnswering) return;
    onAnswer(question.id, value);
  };

  // Each question opens at the top: on a phone the last one's options were far down
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("textarea, input")) return;
      const index = Number(event.key) - 1;
      if (index >= 0 && index < question.options.length) setChoice(index);
      else if (event.key === "Enter" && choice !== undefined) submit(choice);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section aria-labelledby="level-test-question" className="flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-neutral-700 tabular-nums dark:text-neutral-200">
            {t("levelTest.question.number", { number })}
            <span className="text-neutral-400"> · {t(`levelTest.skills.${question.skill}`)}</span>
          </span>
          {confirmRestart ? (
            <span className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={onRestart}>
                {t("levelTest.question.restartConfirm")}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmRestart(false)}>
                {t("common.cancel")}
              </Button>
            </span>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setConfirmRestart(true)}>
              <LuRotateCcw aria-hidden /> {t("levelTest.question.restart")}
            </Button>
          )}
        </div>
        <div
          role="progressbar"
          aria-label={t("levelTest.question.progress", { answered: state.answered })}
          aria-valuemin={0}
          aria-valuemax={state.maxQuestions}
          aria-valuenow={state.answered}
          className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-neutral-500">
          {t("levelTest.question.length", { min: state.minQuestions, max: state.maxQuestions })}
        </p>
      </div>

      {question.text && (
        <article
          lang={state.language}
          aria-label={t("levelTest.question.textLabel")}
          className="rounded-2xl border border-amber-200/70 bg-amber-50/70 p-5 font-serif text-[17px] leading-relaxed whitespace-pre-line text-neutral-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-neutral-100"
        >
          {question.text}
        </article>
      )}

      <h1
        id="level-test-question"
        lang={state.language}
        className="text-xl! leading-snug font-medium! text-neutral-900 sm:text-2xl! dark:text-neutral-50"
      >
        <Stem stem={question.stem} gapLabel={t("levelTest.question.gap")} />
      </h1>

      <div role="radiogroup" aria-labelledby="level-test-question" className="flex flex-col gap-2.5">
        {question.options.map((option, index) => {
          const selected = choice === index;
          return (
            <button
              key={`${question.id}-${index}`}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={isAnswering}
              onClick={() => setChoice(index)}
              onDoubleClick={() => submit(index)}
              className={cn(
                "flex min-h-14 items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 text-left transition dark:bg-neutral-900",
                "focus-visible:ring-4 focus-visible:ring-emerald-400/30 focus-visible:outline-none disabled:opacity-60",
                selected
                  ? "border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/30"
                  : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-700 dark:hover:border-neutral-500",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold",
                  selected
                    ? "bg-emerald-600 text-white"
                    : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
                )}
              >
                {LETTERS[index]}
              </span>
              <span lang={state.language} className="text-[16px] text-neutral-900 dark:text-neutral-50">
                {option}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" disabled={isAnswering} onClick={() => submit(DONT_KNOW)}>
          {t("levelTest.question.dontKnow")}
        </Button>
        <Button
          size="lg"
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          disabled={choice === undefined || isAnswering}
          onClick={() => submit(choice)}
        >
          {isAnswering ? <Spinner /> : null} {t("levelTest.question.next")} {!isAnswering && <LuArrowRight aria-hidden />}
        </Button>
      </div>
      {answerFailed && (
        <p role="alert" className="text-sm text-red-600">
          {t("levelTest.answerFailed")}
        </p>
      )}
    </section>
  );
};
