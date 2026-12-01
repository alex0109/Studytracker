"use client";

import { FC } from "react";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { NewEssayButton } from "@/features/essay/create-essay";

const ORANGE =
  "border-orange-300 bg-white text-orange-800 hover:bg-orange-50 hover:text-orange-900 dark:border-orange-800 dark:bg-neutral-950 dark:text-orange-300 dark:hover:bg-orange-950";

// Writing is daily practice too: one click opens the topic picker
export const TodayEssay: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();

  return (
    <NewEssayButton variant="outline" className={cn(ORANGE, className)}>
      {t("today.essay.button")}
    </NewEssayButton>
  );
};
