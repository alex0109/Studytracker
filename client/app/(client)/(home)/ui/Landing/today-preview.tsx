import { FC } from "react";
import Link from "next/link";
import type { TFunction } from "i18next";
import { LuBookA, LuCalendarCheck, LuClock, LuFlame, LuListChecks, LuPlay } from "react-icons/lu";
import { routes } from "@/shared/config";
import { cn } from "@/shared/lib";
import { Nightingale, NightingalePose } from "@/shared/ui";

// Day 4 of the example: what Today shows, with the same labels and colours as the real page
const SAMPLE = { words: 12, questions: 3, minutes: 6, done: 4, goal: 20, streak: 4 };
// The last seven days, today last and still open: studied every day since the article was added
const WEEK = [false, false, true, true, true, true, false];

export const TodayPreview: FC<{ t: TFunction }> = ({ t }) => {
  const caption = `${t("today.title")}: ${t("today.words", { count: SAMPLE.words })}, ${t("today.questions", { count: SAMPLE.questions })}, ${t("today.minutes", { count: SAMPLE.minutes })}. ${t("streakLine.days", { count: SAMPLE.streak })}.`;

  return (
    <figure className="flex w-full max-w-md flex-col gap-3">
      <figcaption className="sr-only">{caption}</figcaption>

      {/* A picture of the page, not the page: screen readers get the caption instead */}
      <div
        aria-hidden
        className="flex flex-col gap-5 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          <LuCalendarCheck className="text-emerald-600 dark:text-emerald-400" />
          {t("today.title")}
        </span>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/40">
            <span className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-300">
              <LuBookA /> {t("today.startWords")}
            </span>
            <span className="text-2xl font-bold whitespace-nowrap tabular-nums text-neutral-900 dark:text-neutral-50">{SAMPLE.words}</span>
          </div>
          <div className="flex flex-col gap-1 rounded-xl bg-sky-50 p-4 dark:bg-sky-950/40">
            <span className="flex items-center gap-1.5 text-sm text-sky-700 dark:text-sky-300">
              <LuListChecks /> {t("today.startQuestions")}
            </span>
            <span className="text-2xl font-bold whitespace-nowrap tabular-nums text-neutral-900 dark:text-neutral-50">{SAMPLE.questions}</span>
          </div>
          <div className="col-span-2 flex flex-col gap-1 rounded-xl bg-neutral-100 p-4 sm:col-span-1 dark:bg-neutral-800">
            <span className="flex items-center gap-1.5 text-sm text-neutral-600 dark:text-neutral-300">
              <LuClock /> {t("today.title")}
            </span>
            <span className="text-2xl font-bold whitespace-nowrap tabular-nums text-neutral-900 dark:text-neutral-50">
              {t("today.minutes", { count: SAMPLE.minutes })}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-neutral-700 dark:text-neutral-200">{t("today.goal.title")}</span>
            <span className="tabular-nums text-neutral-500">
              {t("today.goal.progress", { done: SAMPLE.done, goal: SAMPLE.goal })}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(SAMPLE.done / SAMPLE.goal) * 100}%` }} />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">{t("today.sources")}</span>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              {t("landing.demo.material.attachments.terms.title")}
            </span>
            <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 dark:bg-sky-950/50 dark:text-sky-200">
              {t("landing.demo.material.title")}
            </span>
          </div>
        </div>

        {/* Clicking the pictured button does what it says; it stays out of the tab order */}
        <Link
          href={routes.app}
          tabIndex={-1}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white transition-colors hover:bg-emerald-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-emerald-100"
        >
          <LuPlay /> {t("today.start")}
        </Link>
      </div>

      <div aria-hidden className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap tabular-nums text-orange-600 dark:text-orange-400">
          <LuFlame className="size-4" />
          {t("streakLine.days", { count: SAMPLE.streak })}
        </span>
        <span className="flex items-center gap-1">
          {WEEK.map((studied, index) => (
            <span
              key={index}
              className={cn(
                "h-1.5 w-4 rounded-full",
                studied ? "bg-orange-500" : index === WEEK.length - 1 ? "ring-1 ring-orange-400 ring-inset" : "bg-neutral-200 dark:bg-neutral-800",
              )}
            />
          ))}
        </span>
        <Nightingale pose={NightingalePose.ANGRY} />
      </div>
    </figure>
  );
};
