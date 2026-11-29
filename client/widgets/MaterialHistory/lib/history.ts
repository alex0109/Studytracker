import type { IMaterialHistoryDay, IMilestone } from "@/entities/material-history";

// "yyyy-MM-dd" of the user's own calendar, read and written without time zones getting in the way
export const parseDay = (value: string) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

export const formatDay = (date: Date) => date.toISOString().slice(0, 10);

export const addDays = (date: Date, days: number) => new Date(date.getTime() + days * 86_400_000);

// Whole minutes and hours; under a minute still shows as one, so a first card isn't "0 min"
export const durationParts = (seconds: number) => {
  const minutes = seconds > 0 ? Math.max(1, Math.round(seconds / 60)) : 0;
  return { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
};

// Mastery is only stored on days with study; between them it stays what it was
export const masterySeries = (days: IMaterialHistoryDay[]) =>
  days.map((day) => ({ date: day.date, mastery: day.masteryPercent }));

export type HeatCell = { date: string; level: 0 | 1 | 2 | 3 | 4; seconds: number; events: number; future: boolean };

// Columns of weeks (Monday first) ending with the week of today, like a contribution graph
export const heatmapWeeks = (days: IMaterialHistoryDay[], today: string, weeks: number): HeatCell[][] => {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const end = parseDay(today);
  const weekday = (end.getUTCDay() + 6) % 7;
  const start = addDays(end, -weekday - (weeks - 1) * 7);

  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = formatDay(addDays(start, w * 7 + d));
      const day = byDate.get(date);
      const seconds = day?.activeSeconds ?? 0;
      const events = day?.events ?? 0;
      const level: HeatCell["level"] =
        events === 0 ? 0 : seconds < 5 * 60 ? 1 : seconds < 15 * 60 ? 2 : seconds < 40 * 60 ? 3 : 4;

      return { date, level, seconds, events, future: date > today };
    }),
  );
};

// Milestones a person can be proud of right now: reached live, not rebuilt from old data
export const isShareable = (milestone: IMilestone) => !milestone.isBackfilled;
