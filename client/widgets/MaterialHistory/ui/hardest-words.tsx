"use client";

import { FC } from "react";
import { useTranslation } from "@/shared/i18n";
import type { IHistoryHardWord } from "@/entities/material-history";
import { Section } from "./section";

// Words answered "don't know" most often, out of those answered at least a few times
export const HardestWords: FC<{ words: IHistoryHardWord[] }> = ({ words }) => {
  const { t } = useTranslation();

  return (
    <Section title={t("materialHistory.hardest.title")} subtitle={t("materialHistory.hardest.subtitle")}>
      {words.length === 0 ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("materialHistory.hardest.empty")}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
          {words.map((word) => (
            <li key={word.entryId} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-50">{word.term}</p>
                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">{word.translation}</p>
              </div>
              <span className="shrink-0 text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
                {t("materialHistory.hardest.misses", { misses: word.misses, answers: word.answers })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
};
