"use client";

import { FC } from "react";
import { useTranslation } from "@/shared/i18n";
import type { IEssaySnapshot } from "@/entities/material-history";
import { Section } from "./section";

const Column: FC<{ heading: string; essay: IEssaySnapshot }> = ({ heading, essay }) => {
  const { t, i18n } = useTranslation();

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-xl bg-neutral-50 p-4 dark:bg-neutral-800/50">
      <p className="text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400">{heading}</p>
      <p className="truncate font-serif text-lg text-neutral-900 dark:text-neutral-50">{essay.title}</p>
      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        {new Date(essay.writtenAt).toLocaleDateString(i18n.language, { day: "numeric", month: "long", year: "numeric" })}
      </p>
      <dl className="mt-1 grid grid-cols-2 gap-2 text-sm">
        <dt className="text-neutral-500 dark:text-neutral-400">{t("materialHistory.essays.score")}</dt>
        <dd className="text-right tabular-nums text-neutral-900 dark:text-neutral-50">{essay.score}</dd>
        <dt className="text-neutral-500 dark:text-neutral-400">{t("materialHistory.essays.words")}</dt>
        <dd className="text-right tabular-nums text-neutral-900 dark:text-neutral-50">{essay.wordCount}</dd>
        <dt className="text-neutral-500 dark:text-neutral-400">{t("materialHistory.essays.uniqueWords")}</dt>
        <dd className="text-right tabular-nums text-neutral-900 dark:text-neutral-50">{essay.uniqueWords}</dd>
        <dt className="text-neutral-500 dark:text-neutral-400">{t("materialHistory.essays.errors")}</dt>
        <dd className="text-right tabular-nums text-neutral-900 dark:text-neutral-50">{essay.errors}</dd>
        {essay.format && essay.examResult && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400">{t("materialHistory.essays.examResult")}</dt>
            <dd className="text-right text-neutral-900 dark:text-neutral-50">{essay.examResult}</dd>
          </>
        )}
      </dl>
    </div>
  );
};

// The first essay next to the latest: how the writing grew
export const EssayEvolution: FC<{ first: IEssaySnapshot | null; latest: IEssaySnapshot | null }> = ({ first, latest }) => {
  const { t } = useTranslation();
  if (!first) return null;

  const examShown = [first, latest].some((essay) => essay?.format && essay.examResult);

  return (
    <Section title={t("materialHistory.essays.title")}>
      {latest ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <Column heading={t("materialHistory.essays.then")} essay={first} />
          <Column heading={t("materialHistory.essays.now")} essay={latest} />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <Column heading={t("materialHistory.essays.first")} essay={first} />
          <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("materialHistory.essays.onlyOne")}</p>
        </div>
      )}
      {examShown && <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">{t("notes.essay.exams.notAffiliated")}</p>}
    </Section>
  );
};
