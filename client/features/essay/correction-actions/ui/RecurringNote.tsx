"use client";

import { FC } from "react";
import { LuRepeat } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { IEssayCorrection, ruleLabelKey, useRecurringMistakes } from "@/entities/essay";

// Above a review: the rules of this text that keep coming back in the last essays of the language
export const RecurringNote: FC<{ language?: string | null; corrections: IEssayCorrection[] }> = ({ language, corrections }) => {
  const { t } = useTranslation();
  const { recurringData } = useRecurringMistakes(language ?? undefined, !!language);
  const codes = new Set(corrections.map((x) => x.ruleCode));
  const here = (recurringData ?? []).filter((x) => codes.has(x.ruleCode));

  if (here.length === 0) return null;

  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm dark:border-amber-900 dark:bg-amber-950/30">
      {here.map((mistake) => (
        <p key={mistake.ruleCode} className="flex items-start gap-2 text-amber-900 dark:text-amber-200">
          <LuRepeat aria-hidden className="mt-0.5 shrink-0" />
          {t("essays.learn.again", { count: mistake.essays, rule: t(ruleLabelKey(mistake.ruleCode) as "essays.rules.other") })}
        </p>
      ))}
    </div>
  );
};
