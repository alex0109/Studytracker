"use client";

import { CSSProperties, FC, useState } from "react";
import { LuCheck, LuRotateCcw, LuX } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import styles from "./landing.module.css";

// The sample material's question, graded by the backend's rule: every wrong pick cancels a right one
const OPTIONS = [
  { id: "glucose", correct: true },
  { id: "carbonDioxide", correct: false },
  { id: "oxygen", correct: true },
  { id: "nitrogen", correct: false },
] as const;

const grade = (picked: string[]) => {
  const correct = OPTIONS.filter((option) => option.correct).map((option) => option.id as string);
  const right = picked.filter((id) => correct.includes(id)).length;
  const wrong = picked.length - right;

  return {
    status: right === correct.length && wrong === 0 ? "correct" : right > wrong ? "partly" : "wrong",
    score: Math.round((Math.max(0, right - wrong) * 100) / correct.length),
  } as const;
};

const SPAN = 30;
const REVIEWS = [1, 4, 12];
// Days that have their own place further down; the ruler links to them
const MARKS: { day: number; tone: "review" | "group" | "stats" }[] = [
  { day: 1, tone: "review" },
  { day: 4, tone: "review" },
  { day: 7, tone: "group" },
  { day: 12, tone: "review" },
  { day: 30, tone: "stats" },
];

const at = (day: number) => `${(day / SPAN) * 100}%`;

// Day 0 of the example: one real question to answer here, and a ruler of the 30 days below it that
// shows when the answer comes back
export const FirstQuestion: FC = () => {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<string[]>([]);
  const [result, setResult] = useState<ReturnType<typeof grade> | null>(null);

  const toggle = (id: string) =>
    setPicked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const reset = () => {
    setPicked([]);
    setResult(null);
  };

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{t("landing.first.label")}</span>

        <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex flex-col gap-1">
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              {t("landing.demo.material.title")} · {t("landing.demo.defend.counter")}
            </span>
            <span className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
              {t("landing.demo.questions.options.title")}
            </span>
            <span className="text-sm text-neutral-500 dark:text-neutral-400">{t("attempt.chooseAll")}</span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {OPTIONS.map((option, index) => {
              const isPicked = picked.includes(option.id);
              const showRight = result && option.correct;
              const showWrong = result && isPicked && !option.correct;

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isPicked}
                  disabled={!!result}
                  onClick={() => toggle(option.id)}
                  className={cn(
                    "flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left font-medium transition-colors",
                    "outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900",
                    isPicked
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                      : "border-neutral-200 text-neutral-800 hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-neutral-500",
                    showRight && !isPicked && "border-emerald-500 text-emerald-800 dark:text-emerald-300",
                  )}
                >
                  <span>
                    <span className="mr-2 opacity-60">{String.fromCharCode(65 + index)}.</span>
                    {t(`landing.demo.questions.options.items.${option.id}`)}
                  </span>
                  {showRight && <LuCheck aria-label={t("results.correctAnswer")} className="shrink-0 text-emerald-500" />}
                  {showWrong && <LuX aria-hidden className="shrink-0 text-red-400" />}
                </button>
              );
            })}
          </div>

          <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm">
              {result && (
                <span className={cn(styles.appear, "font-semibold", {
                  "text-emerald-700 dark:text-emerald-400": result.status === "correct",
                  "text-amber-700 dark:text-amber-400": result.status === "partly",
                  "text-red-600 dark:text-red-400": result.status === "wrong",
                })}>
                  {t(`results.status.${result.status}`)} · {t("landing.demo.defend.score", { score: result.score })}
                </span>
              )}
            </p>
            {result ? (
              <button
                type="button"
                onClick={reset}
                className="flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium text-neutral-700 outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <LuRotateCcw aria-hidden /> {t("landing.demo.defend.tryAgain")}
              </button>
            ) : (
              <button
                type="button"
                disabled={picked.length === 0}
                onClick={() => setResult(grade(picked))}
                className="h-11 rounded-xl bg-emerald-700 px-6 font-medium text-white outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:opacity-40 dark:focus-visible:ring-offset-neutral-900"
              >
                {t("landing.demo.defend.answer")}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* The month at a glance; each marked day is a link to its place on the page */}
      <nav aria-label={t("landing.timeline.rulerLabel")} className="flex flex-col gap-3">
        <div className="relative h-16">
          <span className="absolute top-0 left-0 text-xs font-medium text-neutral-900 dark:text-neutral-100">
            {t("landing.timeline.today")}
          </span>
          {Array.from({ length: SPAN + 1 }, (_, day) => {
            const mark = MARKS.find((item) => item.day === day);
            const review = REVIEWS.indexOf(day);
            // A right answer spreads out over the month; a miss only promises tomorrow, since it
            // keeps coming back sooner until it is right
            const lit = review >= 0 && !!result && (result.status === "correct" || review === 0);

            return (
              <span
                key={day}
                aria-hidden
                style={{ left: at(day), "--i": review } as CSSProperties}
                className={cn(
                  "absolute top-5 h-6 w-[3px] -translate-x-1/2 origin-bottom rounded-full",
                  day === 0 && "bg-neutral-900 dark:bg-neutral-100",
                  !mark && day > 0 && "scale-y-50 bg-neutral-300 dark:bg-neutral-700",
                  mark?.tone === "group" && "scale-y-75 bg-orange-400",
                  mark?.tone === "stats" && "scale-y-75 bg-sky-500",
                  review >= 0 && styles.tick,
                  review >= 0 && (lit ? "bg-emerald-500" : "scale-y-75 bg-neutral-400 dark:bg-neutral-500"),
                )}
              />
            );
          })}
          {MARKS.map(({ day }, index) => (
            <a
              key={day}
              href={`#day-${day}`}
              aria-label={t("landing.timeline.day", { day })}
              style={{ left: at(day) }}
              className={cn(
                "absolute top-11 flex h-6 min-w-6 items-center justify-center rounded-md text-xs font-medium tabular-nums text-neutral-600 outline-none hover:text-neutral-950 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-neutral-400 dark:hover:text-white",
                index === MARKS.length - 1 ? "-translate-x-full justify-end" : "-translate-x-1/2",
              )}
            >
              {day}
            </a>
          ))}
        </div>
        <p className="min-h-12 max-w-xl text-sm text-neutral-600 text-pretty dark:text-neutral-400">
          {result ? (
            <span className={styles.appear}>
              {t(result.status === "correct" ? "landing.first.next" : "landing.first.again")}
            </span>
          ) : (
            t("landing.first.hint")
          )}
        </p>
      </nav>
    </div>
  );
};
