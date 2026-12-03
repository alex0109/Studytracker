"use client";

import { FC, ReactNode } from "react";
import { IconType } from "react-icons";
import { LuCheck } from "react-icons/lu";
import { cn } from "@/shared/lib";

interface ChoiceCardProps {
  icon?: IconType;
  label: string;
  description?: ReactNode;
  selected: boolean;
  onSelect: () => void;
  lang?: string;
}

// A big card to tap; one of a radio group
export const ChoiceCard: FC<ChoiceCardProps> = ({ icon: Icon, label, description, selected, onSelect, lang }) => (
  <button
    type="button"
    role="radio"
    aria-checked={selected}
    onClick={onSelect}
    className={cn(
      "relative flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 bg-white p-4 text-left transition",
      "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400/30 dark:bg-neutral-900",
      selected
        ? "border-emerald-600 shadow-sm"
        : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-700 dark:hover:border-neutral-500",
    )}
  >
    {Icon && (
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl text-xl",
          selected ? "bg-emerald-600 text-white" : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
        )}
      >
        <Icon aria-hidden />
      </span>
    )}
    <span className="flex min-w-0 flex-col">
      <span lang={lang} className="font-semibold text-neutral-900 dark:text-neutral-50">
        {label}
      </span>
      {description && <span className="text-sm text-neutral-500">{description}</span>}
    </span>
    {selected && <LuCheck aria-hidden className="ml-auto shrink-0 text-emerald-600" />}
  </button>
);
