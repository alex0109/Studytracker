"use client";

import { FC } from "react";
import { LuSparkles } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { AiFeatureEnum, AiUsageHint, getFeatureUsage, useAiUsage } from "@/entities/ai";
import { ESSAY_MIN_WORDS } from "@/entities/essay";

interface SubmitReviewButtonProps {
  wordCount: number;
  disabled?: boolean;
  pending: boolean;
  onSubmit: () => void;
  className?: string;
}

// Sends the draft for the red-pen review; under the minimum of words it says how many are missing
export const SubmitReviewButton: FC<SubmitReviewButtonProps> = ({ wordCount, disabled, pending, onSubmit, className }) => {
  const { t } = useTranslation();
  const { aiUsageData } = useAiUsage();
  const { isAvailable } = getFeatureUsage(aiUsageData, AiFeatureEnum.EssayReview);
  const missing = Math.max(0, ESSAY_MIN_WORDS - wordCount);

  return (
    <div className={cn("flex flex-col items-start gap-1.5 sm:items-end", className)}>
      <Button
        size="lg"
        onClick={onSubmit}
        disabled={disabled || pending || missing > 0 || !isAvailable}
        className="bg-violet-700 text-white hover:bg-violet-800 dark:bg-violet-600 dark:text-white dark:hover:bg-violet-500"
      >
        {pending ? <Spinner /> : <LuSparkles aria-hidden />} {t("essays.review.submit")}
      </Button>
      {missing > 0 ? (
        <span className="text-xs text-neutral-500">{t("essays.review.missingWords", { count: missing })}</span>
      ) : (
        <AiUsageHint feature={AiFeatureEnum.EssayReview} />
      )}
    </div>
  );
};
