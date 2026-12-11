"use client";

import { FC } from "react";
import { IconType } from "react-icons";
import { LuChevronRight, LuLink, LuPencil, LuSparkles } from "react-icons/lu";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";

export type MaterialWay = "manual" | "ai" | "link";

const WAYS: { way: MaterialWay; icon: IconType; tint: string }[] = [
  { way: "manual", icon: LuPencil, tint: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200" },
  { way: "ai", icon: LuSparkles, tint: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300" },
  { way: "link", icon: LuLink, tint: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300" },
];

interface MaterialWayChoiceProps {
  onPick: (way: MaterialWay) => void;
}

// The first step of "Add material": empty, written by the AI, or from a link. Whole rows are the targets,
// easy to hit with a thumb
export const MaterialWayChoice: FC<MaterialWayChoiceProps> = ({ onPick }) => {
  const { t } = useTranslation();

  return (
    <ul className="flex flex-col gap-2 pb-1">
      {WAYS.map(({ way, icon: Icon, tint }) => (
        <li key={way}>
          <button
            type="button"
            onClick={() => onPick(way)}
            className={cn(
              "group flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition",
              "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-900/10 dark:focus-visible:ring-white/10",
              way === "ai"
                ? "border-violet-200 bg-violet-50/60 hover:border-violet-300 hover:bg-violet-50 dark:border-violet-900 dark:bg-violet-950/30 dark:hover:border-violet-800"
                : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/50",
            )}
          >
            <span aria-hidden className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl text-lg", tint)}>
              <Icon />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-medium text-neutral-900 dark:text-neutral-50">{t(`materials.ways.${way}.title`)}</span>
              <span className="text-sm text-pretty text-neutral-500 dark:text-neutral-400">{t(`materials.ways.${way}.text`)}</span>
            </span>
            <LuChevronRight
              aria-hidden
              className="shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </button>
        </li>
      ))}
    </ul>
  );
};
