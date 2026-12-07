import { FC } from "react";
import type { TFunction } from "i18next";
import { LuCheck } from "react-icons/lu";
import { cn } from "@/shared/lib";
import styles from "./landing.module.css";

// Day 12 of the example: the day-0 question again, and the gaps between its reviews so far.
// Days 1, 4 and 12, then the next one around day 30
const GAPS = [1, 3, 8];
const NEXT = 18;

export const Intervals: FC<{ t: TFunction }> = ({ t }) => (
  <div className="flex w-full max-w-xl flex-col gap-6">
    <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <span className="text-sm text-neutral-500 dark:text-neutral-400">
        {t("landing.demo.material.title")} · {t("landing.timeline.tags.review")}
      </span>
      <span className="font-semibold text-neutral-900 dark:text-neutral-50">{t("landing.demo.questions.options.title")}</span>
      <span className="flex flex-wrap gap-2 text-sm font-medium">
        {(["glucose", "oxygen"] as const).map((item) => (
          <span
            key={item}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
          >
            <LuCheck aria-hidden /> {t(`landing.demo.questions.options.items.${item}`)}
          </span>
        ))}
      </span>
    </div>

    <figure className="flex flex-col gap-3">
      <figcaption className="text-sm font-medium text-neutral-700 dark:text-neutral-300">{t("landing.days.d12.intervals")}</figcaption>
      <ol className="flex flex-col gap-2.5">
        {[...GAPS, NEXT].map((gap) => {
          const next = gap === NEXT;

          return (
            <li key={gap} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
              <span className="h-3">
                <span
                  style={{ width: `${(gap / NEXT) * 100}%` }}
                  className={cn(
                    styles.grow,
                    "block h-full min-w-3 rounded-full",
                    next ? "border-2 border-dashed border-emerald-500" : "bg-emerald-500",
                  )}
                />
              </span>
              <span className={cn("text-sm whitespace-nowrap tabular-nums", next ? "text-neutral-500" : "text-neutral-800 dark:text-neutral-200")}>
                {next && "≈ "}
                {t("landing.days.d12.interval", { count: gap })}
                {next && ` · ${t("landing.days.d12.next")}`}
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  </div>
);
