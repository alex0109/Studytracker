"use client";

import { CSSProperties, KeyboardEvent, ReactNode, useId, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/shared/lib";
import { InfoTooltip } from "../InfoTooltip/info-tooltip";

export interface SegmentedOption<T> {
  value: T;
  label: ReactNode;
  // Said under the control while this option is chosen
  hint?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  lang?: string;
}

interface SegmentedControlProps<T> {
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  // Shown above the control; hidden, it still names the group for screen readers
  showLabel?: boolean;
  // More about the whole choice, behind an ⓘ next to the label
  labelHint?: string;
  size?: "md" | "sm";
  // Only as wide as its options from the small breakpoint on; always full width on a phone
  fit?: boolean;
  // Rows of three instead of two on a phone, when there are more than three long options:
  // fewer rows where height is short, as in a dialog
  phoneColumns?: 2 | 3;
  className?: string;
}

// One choice out of a few, as equal segments. The text is centred and wraps instead of being cut,
// a phone gets 44px targets, more than three options take two rows on a phone. Arrows move the choice
export const SegmentedControl = <T extends string | number | boolean | null>({
  label,
  options,
  value,
  onChange,
  showLabel = true,
  labelHint,
  size = "md",
  fit = false,
  phoneColumns = 2,
  className,
}: SegmentedControlProps<T>) => {
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = options.find((option) => option.value === value);
  // Four or more long labels take two rows on a phone; short ones (numbers, levels) stay in one
  const short = options.every((option) => typeof option.label === "string" && option.label.length <= 6);
  const many = options.length > 3 && !short;
  const threes = many && phoneColumns === 3;
  // Rows of three on a six-column grid: a last row of two or one is stretched to the full width
  const rest = options.length % 3;
  const phoneSpan = (index: number) =>
    !threes ? undefined : rest && index >= options.length - rest ? (rest === 2 ? "col-span-3" : "col-span-6") : "col-span-2";

  const move = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    for (let next = index + step, tries = 0; tries < options.length; next += step, tries++) {
      const wrapped = (next + options.length) % options.length;
      if (options[wrapped].disabled) continue;
      onChange(options[wrapped].value);
      buttons.current[wrapped]?.focus();
      return;
    }
  };

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", fit ? "w-full sm:w-fit" : "w-full", className)}>
      {showLabel && (
        <span id={`${id}-label`} className="flex items-center gap-1 text-sm font-medium text-neutral-700 dark:text-neutral-300">
          {label}
          {labelHint && <InfoTooltip label={label} text={labelHint} className="-my-2" />}
        </span>
      )}
      <div
        role="radiogroup"
        aria-labelledby={showLabel ? `${id}-label` : undefined}
        aria-label={showLabel ? undefined : label}
        style={{ "--segments": options.length } as CSSProperties}
        className={cn(
          "grid gap-1 rounded-2xl bg-neutral-100 p-1 dark:bg-neutral-800",
          many
            ? cn(threes ? "grid-cols-6" : "grid-cols-2", "sm:[grid-template-columns:repeat(var(--segments),minmax(0,1fr))]")
            : "[grid-template-columns:repeat(var(--segments),minmax(0,1fr))]",
          fit && "sm:[grid-template-columns:repeat(var(--segments),auto)]",
        )}
      >
        {options.map((option, index) => {
          const isSelected = option.value === value;
          return (
            <button
              key={String(option.value)}
              ref={(element) => {
                buttons.current[index] = element;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              // One stop for Tab; the arrows go between the options
              tabIndex={isSelected || (!selected && index === 0) ? 0 : -1}
              disabled={option.disabled}
              lang={option.lang}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => move(event, index)}
              className={cn(
                "relative flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-1 text-center font-medium leading-tight transition-colors sm:px-2",
                // Whole words wrap; a word too long for its segment is hyphenated, never cut or spilled
                "break-words [hyphens:auto] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
                "disabled:cursor-not-allowed disabled:opacity-40",
                phoneSpan(index) && cn(phoneSpan(index), "sm:col-span-1"),
                size === "sm" ? "min-h-10 py-1 text-sm sm:min-h-8 sm:text-xs" : "min-h-11 py-1.5 text-sm sm:min-h-9",
                isSelected
                  ? "text-neutral-900 dark:text-white"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white",
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId={`segment-${id}`}
                  aria-hidden
                  className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-neutral-950"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              {option.icon && <span className="relative shrink-0">{option.icon}</span>}
              <span className="relative min-w-0">{option.label}</span>
            </button>
          );
        })}
      </div>
      {selected?.hint && (
        <p aria-live="polite" className="text-sm text-neutral-500 dark:text-neutral-400">
          {selected.hint}
        </p>
      )}
    </div>
  );
};
