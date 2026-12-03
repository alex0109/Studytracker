"use client";

import { FC } from "react";
import { StreakModeEnum } from "../model";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

interface StreakModeChoiceProps {
  value: StreakModeEnum;
  onChange: (mode: StreakModeEnum) => void;
  disabled?: boolean;
}

// Two options, each with one line on what it means
export const StreakModeChoice: FC<StreakModeChoiceProps> = ({ value, onChange, disabled }) => {
  const { t } = useTranslation();

  return (
    <div role="radiogroup" aria-label={t("groups.mode.label")} className="grid gap-2 sm:grid-cols-2">
      {[StreakModeEnum.Individual, StreakModeEnum.Collective].map((mode) => (
        <button
          key={mode}
          type="button"
          role="radio"
          aria-checked={value === mode}
          disabled={disabled}
          onClick={() => onChange(mode)}
          className={cn(
            "flex flex-col gap-1 rounded-xl border p-3 text-left transition disabled:opacity-50",
            value === mode
              ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20 dark:bg-emerald-950/40"
              : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600",
          )}
        >
          <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">{t(`groups.mode.${mode}.title`)}</span>
          <span className="text-xs text-neutral-500">{t(`groups.mode.${mode}.text`)}</span>
        </button>
      ))}
    </div>
  );
};
