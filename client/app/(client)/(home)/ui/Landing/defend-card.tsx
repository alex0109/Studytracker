import { FC } from "react";
import type { TFunction } from "i18next";
import { LuCheck, LuX } from "react-icons/lu";
import { cn } from "@/shared/lib";

const CONFIDENCE = ["low", "medium", "high"] as const;

// Day 1 of the example, frozen at its most telling moment: a confident answer that was wrong.
// Labels are the attempt page's own
export const DefendCard: FC<{ t: TFunction }> = ({ t }) => (
  <div className="flex max-w-xl flex-col gap-5 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900">
    <div className="flex flex-col gap-1">
      <span className="text-sm text-neutral-500 dark:text-neutral-400">
        {t("landing.demo.material.title")} · {t("landing.demo.defend.counter")}
      </span>
      <span className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
        {t("landing.demo.questions.trueFalse.title")}
      </span>
    </div>

    <div className="grid grid-cols-2 gap-2 text-sm font-medium">
      <span className="flex h-11 items-center justify-between rounded-xl border border-red-300 bg-red-50 px-4 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
        {t("questions.true")} <LuX aria-hidden />
      </span>
      <span className="flex h-11 items-center justify-between rounded-xl border border-emerald-500 px-4 text-emerald-800 dark:text-emerald-300">
        {t("questions.false")} <LuCheck aria-label={t("results.correctAnswer")} />
      </span>
    </div>

    <div className="flex flex-col gap-2">
      <span className="text-sm text-neutral-500 dark:text-neutral-400">{t("attempt.confidenceQuestion")}</span>
      <div className="grid grid-cols-3 gap-2 text-center text-sm font-medium">
        {CONFIDENCE.map((level) => (
          <span
            key={level}
            className={cn(
              "flex min-h-10 items-center justify-center rounded-xl px-2 py-1.5",
              level === "high"
                ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400",
            )}
          >
            {t(`attempt.confidence.${level}`)}
          </span>
        ))}
      </div>
    </div>

    <p className="border-t border-neutral-100 pt-4 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
      <span className="font-semibold text-red-600 dark:text-red-400">{t("results.status.wrong")}.</span>{" "}
      {t("landing.demo.defend.feedback.wrongSure")}
    </p>
  </div>
);
