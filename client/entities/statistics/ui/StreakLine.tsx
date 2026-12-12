"use client";

import { FC } from "react";
import { LuFlame } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { Nightingale, NightingalePose } from "@/shared/ui";
import { useStatisticsStudyStreak } from "../hooks";

const DAYS = 7;

// One quiet line at the top of the study pages: the streak, the last week as seven marks, and whether
// today already counts. Nothing to press, only something to keep in mind, so it stays narrow: across a
// whole page its three parts drifted far apart. The nightingale at the end shows today at a glance: a heart
// once it counts, cross while a streak waits for today, sad with no streak at all
export const StreakLine: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  const { statisticsStudyStreakData: streak } = useStatisticsStudyStreak();

  // The same height while loading, so the page doesn't jump
  if (!streak) return <div aria-hidden className={cn("h-11 w-full max-w-lg", className)} />;

  const days = streak.recentDays.slice(-DAYS);
  const frozen = (streak.recentFrozenDays ?? []).slice(-DAYS);
  const active = streak.currentStreakDays > 0;

  return (
    <div
      className={cn(
        "flex h-11 w-full max-w-lg items-center gap-3 rounded-full border border-neutral-200 bg-white/80 px-4 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/80",
        className,
      )}
    >
      <span className={cn("flex min-w-0 items-center gap-1.5 text-sm font-semibold tabular-nums", active ? "text-orange-600 dark:text-orange-400" : "text-neutral-400")}>
        <LuFlame aria-hidden className="size-4 shrink-0" />
        <span className="truncate">{active ? t("streakLine.days", { count: streak.currentStreakDays }) : t("streakLine.title")}</span>
      </span>

      {/* The last seven days, today last; a frozen day is kept, not studied */}
      <ol aria-label={t("streakLine.week")} className="ml-auto flex shrink-0 items-center gap-1">
        {days.map((studied, index) => {
          const isToday = index === days.length - 1;
          return (
            <li
              key={index}
              aria-label={isToday ? t(studied ? "streakLine.todayDone" : "streakLine.todayOpen") : undefined}
              className={cn(
                "h-1.5 w-3 rounded-full sm:w-5",
                studied
                  ? "bg-orange-500"
                  : frozen[index]
                    ? "bg-sky-300 dark:bg-sky-700"
                    : "bg-neutral-200 dark:bg-neutral-700",
                isToday && !studied && "bg-transparent ring-1 ring-orange-400 ring-inset",
              )}
            />
          );
        })}
      </ol>

      {streak.studiedToday && (
        <span className="hidden text-xs text-emerald-700 sm:inline dark:text-emerald-400">{t("streakLine.todayDone")}</span>
      )}

      {/* Today's mark already says it to screen readers. At 1.5 a pixel of the drawing is still 3 pixels on
          the 2x screens most people have, and the bird fills the line without poking out of it */}
      <Nightingale
        pose={streak.studiedToday ? NightingalePose.HEART : active ? NightingalePose.ANGRY : NightingalePose.SAD}
        scale={1.5}
        className="-mr-1"
      />
    </div>
  );
};
