"use client";

import { FC } from "react";
import { LuHistory } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { EssayReviewCard } from "@/entities/note/@x/essay";
import { IEssayReviewResult } from "../../model";
import { toReviewCard } from "../../lib/to-review-card";

interface EssayResultProps {
  review: IEssayReviewResult;
  wordCount: number;
  // Corrections are shown as marks in the text instead of the list
  hideCorrections?: boolean;
}

// The review of the last submitted draft, with a note when it is an old check or the text changed after it
export const EssayResult: FC<EssayResultProps> = ({ review, wordCount, hideCorrections = false }) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-3">
      {(review.isLegacy || review.isOutdated) && (
        <p className="flex items-start gap-2 rounded-xl bg-neutral-100 px-3 py-2 text-sm text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
          <LuHistory aria-hidden className="mt-0.5 shrink-0" />
          {review.isOutdated ? t("essays.result.outdated") : t("essays.result.legacy")}
        </p>
      )}
      <EssayReviewCard review={toReviewCard(review, wordCount)} hideCorrections={hideCorrections} />
    </div>
  );
};
