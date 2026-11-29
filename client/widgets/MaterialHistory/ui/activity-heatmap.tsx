"use client";

import { FC } from "react";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import type { IMaterialHistoryDay } from "@/entities/material-history";
import { durationParts, heatmapWeeks, parseDay } from "../lib/history";
import { Section } from "./section";

const WEEKS = 26;
const LEVELS = [
  "bg-neutral-100 dark:bg-neutral-800",
  "bg-neutral-300 dark:bg-neutral-600",
  "bg-neutral-500 dark:bg-neutral-400",
  "bg-neutral-700 dark:bg-neutral-200",
  "bg-neutral-900 dark:bg-white",
];

// Half a year of days on this material; darker is more time spent
export const ActivityHeatmap: FC<{ days: IMaterialHistoryDay[]; today: string }> = ({ days, today }) => {
  const { t, i18n } = useTranslation();
  const weeks = heatmapWeeks(days, today, WEEKS);

  const title = (date: string, seconds: number, events: number) => {
    const day = parseDay(date).toLocaleDateString(i18n.language, { day: "numeric", month: "long", timeZone: "UTC" });
    if (events === 0) return t("materialHistory.heatmap.nothing", { day });
    const { hours, minutes } = durationParts(seconds);
    return t("materialHistory.heatmap.day", { day, minutes: hours * 60 + minutes });
  };

  return (
    <Section title={t("materialHistory.heatmap.title")}>
      <div className="flex gap-1 overflow-x-auto pb-1" role="grid" aria-label={t("materialHistory.heatmap.title")}>
        {weeks.map((week) => (
          <div key={week[0].date} className="flex flex-col gap-1" role="row">
            {week.map((cell) => (
              <span
                key={cell.date}
                role="gridcell"
                title={cell.future ? undefined : title(cell.date, cell.seconds, cell.events)}
                aria-label={cell.future ? undefined : title(cell.date, cell.seconds, cell.events)}
                className={cn("size-3 rounded-[3px]", cell.future ? "opacity-0" : LEVELS[cell.level])}
              />
            ))}
          </div>
        ))}
      </div>
    </Section>
  );
};
