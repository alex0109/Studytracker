"use client";

import { FC } from "react";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { useFeatures } from "@/entities/material-history";
import { NewEssayButton } from "@/features/essay/create-essay";
import { WriteEssayButton } from "@/features/note/create-note";

const ORANGE =
  "border-orange-300 bg-white text-orange-800 hover:bg-orange-50 hover:text-orange-900 dark:border-orange-800 dark:bg-neutral-950 dark:text-orange-300 dark:hover:bg-orange-950";

// Writing is daily practice too: one click opens the topic picker. With the essays section off, the essay is
// written as a note in a material, as before
export const TodayEssay: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  const { essays } = useFeatures();

  if (!essays) return <WriteEssayButton className={className} />;

  return (
    <NewEssayButton variant="outline" className={cn(ORANGE, className)}>
      {t("today.essay.button")}
    </NewEssayButton>
  );
};
