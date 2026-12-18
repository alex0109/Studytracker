"use client";

import { FC } from "react";
import { cn } from "@/shared/lib";
import { CEFR_LEVELS } from "../../model";

interface LevelScaleProps {
  level: string;
  closerTo?: string | null;
  // The writing part's level, marked apart: it is judged on its own, not mixed into the test
  writingLevel?: string | null;
  size?: "sm" | "lg";
  // On a dark card the empty steps and labels go light
  onDark?: boolean;
  className?: string;
}

// Where in its level the marker sits: near the neighbour it leans to, or in the middle
const offsetIn = (level: string, closerTo?: string | null) => {
  if (!closerTo) return 50;
  return CEFR_LEVELS.indexOf(closerTo as never) > CEFR_LEVELS.indexOf(level as never) ? 80 : 20;
};

// A1 to C2 as six steps, the level filled up to and the marker inside its step
export const LevelScale: FC<LevelScaleProps> = ({ level, closerTo, writingLevel, size = "lg", onDark, className }) => {
  const index = CEFR_LEVELS.indexOf(level as never);
  const writingIndex = writingLevel ? CEFR_LEVELS.indexOf(writingLevel as never) : -1;
  const step = 100 / CEFR_LEVELS.length;

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)} aria-hidden>
      <div className={cn("relative flex w-full gap-1", size === "lg" ? "h-3" : "h-2")}>
        {CEFR_LEVELS.map((name, i) => (
          <span
            key={name}
            className={cn(
              "h-full flex-1 first:rounded-l-full last:rounded-r-full",
              i < index && (onDark ? "bg-emerald-800" : "bg-emerald-300 dark:bg-emerald-800"),
              i === index && (onDark ? "bg-emerald-400" : "bg-emerald-600"),
              i > index && (onDark ? "bg-white/15" : "bg-neutral-200 dark:bg-neutral-800"),
            )}
          />
        ))}
        {index >= 0 && (
          <span
            className={cn(
              "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow",
              onDark
                ? "border-neutral-950 bg-white"
                : "border-white bg-neutral-900 dark:border-neutral-900 dark:bg-white",
              size === "lg" ? "size-5" : "size-3.5",
            )}
            style={{ left: `${index * step + (offsetIn(level, closerTo) * step) / 100}%` }}
          />
        )}
        {writingIndex >= 0 && (
          <span
            className={cn(
              "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2",
              onDark ? "border-sky-400 bg-neutral-950" : "border-sky-600 bg-white dark:bg-neutral-900",
              size === "lg" ? "size-4" : "size-3",
            )}
            style={{ left: `${writingIndex * step + step / 2}%` }}
          />
        )}
      </div>
      <div className="flex w-full">
        {CEFR_LEVELS.map((name, i) => (
          <span
            key={name}
            className={cn(
              "flex-1 text-center tabular-nums",
              size === "lg" ? "text-xs" : "text-[11px]",
              i === index
                ? onDark
                  ? "font-semibold text-white"
                  : "font-semibold text-neutral-900 dark:text-neutral-50"
                : onDark
                  ? "text-white/45"
                  : "text-neutral-400",
            )}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
};
