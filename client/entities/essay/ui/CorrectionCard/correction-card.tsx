"use client";

import { FC, ReactNode } from "react";
import { LuArrowRight, LuChevronLeft, LuChevronRight, LuTriangleAlert } from "react-icons/lu";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { IEssayCorrection } from "../../model";
import { CATEGORY_MARKS } from "../EssayMarkedText/essay-marked-text";

interface CorrectionCardProps {
  correction: IEssayCorrection;
  number: number;
  total: number;
  onPrevious?: () => void;
  onNext?: () => void;
  lang?: string;
  // What can be done with it: add the word, make a card
  actions?: ReactNode;
  // A line above the fix, e.g. that this rule keeps coming back
  note?: ReactNode;
}

// One mark explained: what was written, the smallest fix, and why
export const CorrectionCard: FC<CorrectionCardProps> = ({ correction, number, total, onPrevious, onNext, lang, actions, note }) => {
  const { t } = useTranslation();

  return (
    <div aria-live="polite" className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
          <span className={cn("underline underline-offset-4", CATEGORY_MARKS[correction.category])}>
            {t(`essays.review.categories.${correction.category}`)}
          </span>
          {correction.severity === "Major" && (
            <span className="flex items-center gap-1 normal-case text-rose-600 dark:text-rose-400">
              <LuTriangleAlert aria-hidden /> {t("essays.review.major")}
            </span>
          )}
        </span>
        <span className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!onPrevious}
            aria-label={t("essays.review.previous")}
            className="rounded-full p-1.5 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <LuChevronLeft aria-hidden />
          </button>
          <span className="text-xs tabular-nums text-neutral-500">
            {number} / {total}
          </span>
          <button
            type="button"
            onClick={onNext}
            disabled={!onNext}
            aria-label={t("essays.review.next")}
            className="rounded-full p-1.5 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <LuChevronRight aria-hidden />
          </button>
        </span>
      </div>
      {note}
      <p className="flex flex-wrap items-center gap-2 text-base" lang={lang}>
        <span className="break-words text-rose-600 line-through decoration-rose-400/70 dark:text-rose-400">{correction.original}</span>
        <LuArrowRight className="shrink-0 text-neutral-400" aria-label={t("essays.review.becomes")} />
        <span className="break-words font-medium text-emerald-700 dark:text-emerald-400">{correction.suggestion}</span>
      </p>
      {correction.explanation && <p className="text-sm text-neutral-600 dark:text-neutral-300">{correction.explanation}</p>}
      {actions}
    </div>
  );
};
