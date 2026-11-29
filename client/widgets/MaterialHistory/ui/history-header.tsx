"use client";

import { FC } from "react";
import { useTranslation } from "@/shared/i18n";
import { LaurelWreath } from "@/shared/ui";
import type { IMaterialHistory } from "@/entities/material-history";
import { durationParts } from "../lib/history";
import { Section } from "./section";

const Stat: FC<{ value: string; label: string }> = ({ value, label }) => (
  <div className="flex flex-col">
    <span className="font-serif text-2xl text-neutral-900 tabular-nums dark:text-neutral-50">{value}</span>
    <span className="text-xs text-neutral-500 dark:text-neutral-400">{label}</span>
  </div>
);

// The wreath and the few numbers that tell the story at a glance
export const HistoryHeader: FC<{ history: IMaterialHistory }> = ({ history }) => {
  const { t, i18n } = useTranslation();
  const { summary, wreath } = history;
  const time = durationParts(summary.activeSeconds);
  const number = (value: number) => value.toLocaleString(i18n.language);

  return (
    <Section className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <LaurelWreath
        leaves={wreath.leaves}
        max={wreath.maxLeaves}
        closed={wreath.isClosed}
        goldLeaf={wreath.hasGoldLeaf}
        label={t("materialHistory.wreath.label", { count: wreath.leaves })}
        className="size-36 shrink-0"
      >
        <span className="font-serif text-3xl text-neutral-900 dark:text-neutral-50">
          {Math.round(summary.masteryPercent)}%
        </span>
      </LaurelWreath>
      <div className="grid w-full grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
        <Stat
          value={time.hours > 0 ? t("materialHistory.duration.hours", { hours: time.hours, minutes: time.minutes }) : t("materialHistory.duration.minutes", { minutes: time.minutes })}
          label={t("materialHistory.stats.time")}
        />
        <Stat value={number(summary.sessions)} label={t("materialHistory.stats.sessions", { count: summary.sessions })} />
        <Stat value={number(summary.activeDays)} label={t("materialHistory.stats.days", { count: summary.activeDays })} />
        <Stat value={number(summary.wordsLearned)} label={t("materialHistory.stats.wordsLearned", { count: summary.wordsLearned })} />
        <Stat
          value={number(summary.currentStreakDays)}
          label={t("materialHistory.stats.streak", { longest: summary.longestStreakDays })}
        />
        <Stat
          value={number(summary.questionsAnswered + summary.cardsReviewed)}
          label={t("materialHistory.stats.answers", { count: summary.questionsAnswered + summary.cardsReviewed })}
        />
      </div>
    </Section>
  );
};
