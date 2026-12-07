import { FC } from "react";
import type { TFunction } from "i18next";
import { recallWithoutReviews, recallWithReviews, SPAN_DAYS } from "../../lib/memory-curve";

const percent = (value: number) => `≈${Math.round(value * 100)}%`;

// Day 30 of the example: where the two lines of the spine have ended up, as numbers, and two of the
// figures the statistics page keeps
export const Retention: FC<{ t: TFunction }> = ({ t }) => (
  <div className="flex w-full max-w-3xl flex-col gap-8">
    <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:gap-x-12">
      <div className="flex flex-col gap-1">
        <dt className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
          <span aria-hidden className="h-[3px] w-5 rounded-full bg-emerald-500" />
          {t("landing.days.d30.with")}
        </dt>
        <dd className="text-5xl font-semibold tracking-[-0.05em] text-emerald-600 tabular-nums sm:text-8xl dark:text-emerald-400">
          {percent(recallWithReviews(SPAN_DAYS))}
        </dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
          <span aria-hidden className="w-5 border-t-[1.5px] border-dashed border-neutral-400" />
          {t("landing.days.d30.without")}
        </dt>
        <dd className="text-5xl font-semibold tracking-[-0.05em] text-neutral-500 tabular-nums sm:text-8xl">
          {percent(recallWithoutReviews(SPAN_DAYS))}
        </dd>
      </div>
    </dl>
    <p className="-mt-4 max-w-xl text-sm text-neutral-500 text-pretty dark:text-neutral-400">{t("landing.days.d30.estimate")}</p>

    <dl className="flex flex-wrap gap-x-10 gap-y-4 border-t border-neutral-200 pt-5 dark:border-neutral-800">
      <div className="flex flex-col gap-0.5">
        <dt className="text-sm text-neutral-500 dark:text-neutral-400">{t("landing.demo.stats.accuracy")}</dt>
        <dd className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
          78% <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{t("landing.demo.stats.growth")}</span>
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-sm text-neutral-500 dark:text-neutral-400">{t("landing.demo.stats.streak")}</dt>
        <dd className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">{t("landing.demo.stats.streakDays")}</dd>
      </div>
    </dl>
  </div>
);
