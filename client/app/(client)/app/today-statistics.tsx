"use client";

import { FC } from "react";
import Link from "next/link";
import { LuArrowRight, LuChartColumn } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { InfoTooltip } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";

// A quiet way on to the statistics, under the day's work
export const TodayStatistics: FC = () => {
  const { t } = useTranslation();

  return (
    <section className="flex w-full max-w-2xl flex-col gap-3 rounded-2xl border border-neutral-200 bg-white/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:bg-neutral-900/70">
      <span className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
          <LuChartColumn aria-hidden />
        </span>
        <span className="flex items-center gap-1 text-sm font-medium text-neutral-900 dark:text-neutral-50">
          {t("today.statistics.title")}
          <InfoTooltip label={t("today.statistics.title")} text={t("today.statistics.text")} className="-my-2" />
        </span>
      </span>
      <Button asChild variant="outline" size="sm" className="self-start sm:self-auto">
        <Link href="/statistics">
          {t("nav.statistics")} <LuArrowRight aria-hidden />
        </Link>
      </Button>
    </section>
  );
};
