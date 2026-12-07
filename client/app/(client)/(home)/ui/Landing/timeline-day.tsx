import { FC, ReactNode } from "react";
import type { TFunction } from "i18next";
import { cn } from "@/shared/lib";
import { spineSegment } from "../../lib/memory-curve";
import styles from "./landing.module.css";

export type DayTone = "start" | "review" | "group" | "stats" | "you";

const TONES: Record<DayTone, string> = {
  start: "text-neutral-500 dark:text-neutral-400",
  review: "text-emerald-700 dark:text-emerald-400",
  group: "text-orange-700 dark:text-orange-400",
  stats: "text-sky-700 dark:text-sky-400",
  you: "text-emerald-700 dark:text-emerald-400",
};

// Memory with the reviews (green) and without any (grey) for the days this stretch covers. With no
// days given it is a fresh start: a dot and a line that hasn't faded yet
const Spine: FC<{ days?: [number, number]; className?: string }> = ({ days, className }) => {
  if (!days) {
    const fullX = spineSegment(0, 0).fullX;

    return (
      <div aria-hidden className={cn("relative", className)}>
        <span
          style={{ left: `${fullX}%` }}
          className="absolute top-0 bottom-1/3 w-[2.5px] -translate-x-1/2 bg-linear-to-b from-emerald-500 to-transparent"
        />
        <span
          style={{ left: `${fullX}%` }}
          className="absolute top-0 size-3 -translate-1/2 rounded-full bg-emerald-500"
        />
      </div>
    );
  }

  const segment = spineSegment(...days);

  return (
    <div aria-hidden className={cn("relative", className)}>
      <div className={cn(styles.spine, "absolute inset-0")}>
        {/* Stretched to the height of the day; the strokes keep their width */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="block h-full w-full overflow-visible">
          <path
            d={segment.withoutReviews}
            fill="none"
            strokeWidth={1.5}
            strokeDasharray="3 5"
            vectorEffect="non-scaling-stroke"
            className="stroke-neutral-400 dark:stroke-neutral-600"
          />
          <path
            d={segment.withReviews}
            fill="none"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-emerald-500"
          />
        </svg>
      </div>
      {segment.review && (
        <span
          style={{ left: `${segment.fullX}%` }}
          className="absolute top-0 size-3 -translate-1/2 rounded-full border-[2.5px] border-emerald-500 bg-neutral-50 dark:bg-neutral-950"
        />
      )}
    </div>
  );
};

interface TimelineDayProps {
  id: string;
  day: number;
  tone: DayTone;
  // Days the spine covers in this stretch; none for a fresh start
  spine?: [number, number];
  t: TFunction;
  children: ReactNode;
  last?: boolean;
}

// One day of the example. The rows sit edge to edge, so the spine runs unbroken down the page, and
// the day number sticks while its day is on screen: under the bar on a phone, in the margin on wide
// screens. Screen readers get the day from the heading instead
export const TimelineDay: FC<TimelineDayProps> = ({ id, day, tone, spine, t, children, last }) => (
  <section
    id={id}
    className="grid scroll-mt-20 grid-cols-[1rem_minmax(0,1fr)] gap-x-3 sm:gap-x-5 lg:scroll-mt-24 lg:grid-cols-[4.5rem_7rem_minmax(0,1fr)] lg:gap-x-6"
  >
    <Spine days={spine} className="col-start-1 row-span-2 row-start-1" />

    <div
      aria-hidden
      className={cn(
        "sticky top-[4.5rem] z-10 col-start-2 row-start-1 flex items-baseline gap-2 self-start bg-neutral-50/90 py-3 backdrop-blur-sm dark:bg-neutral-950/90",
        // The bottom margin keeps a gap when the next day's number pushes this one away
        "lg:top-28 lg:row-span-2 lg:mb-24 lg:flex-col lg:items-start lg:gap-1 lg:bg-transparent lg:py-0 lg:backdrop-blur-none dark:lg:bg-transparent",
      )}
    >
      <span className="text-2xl font-semibold tracking-tight text-neutral-900 tabular-nums lg:text-7xl lg:leading-[0.85] lg:tracking-[-0.05em] dark:text-neutral-50">
        {day}
      </span>
      <span className="text-sm text-neutral-500 dark:text-neutral-400">{t("landing.timeline.dayWord")}</span>
      <span className={cn("text-sm font-medium", TONES[tone])}>
        <span className="lg:hidden">· </span>
        {t(`landing.timeline.tags.${tone}`)}
      </span>
    </div>

    <div
      className={cn(
        "col-start-2 row-start-2 flex min-w-0 flex-col gap-6 pt-1 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:pt-0",
        last ? "pb-16 lg:pb-20" : "pb-24 lg:pb-36",
      )}
    >
      {children}
    </div>
  </section>
);

// The heading every day after the first carries, with the day said out loud for screen readers
export const DayHeading: FC<{ id: string; day: number; title: string; text?: string; t: TFunction }> = ({
  id,
  day,
  title,
  text,
  t,
}) => (
  <div className="flex max-w-2xl flex-col gap-3">
    <h2 id={id} className="text-3xl! leading-[1.1]! font-semibold! tracking-[-0.025em] text-balance sm:text-4xl!">
      <span className="sr-only">{t("landing.timeline.day", { day })}. </span>
      {title}
    </h2>
    {text && <p className="text-lg text-neutral-600 text-pretty dark:text-neutral-400">{text}</p>}
  </div>
);
