"use client";

import { FC } from "react";
import { useFeatures } from "@/entities/material-history";
import { useRecurringMistakes } from "@/entities/essay";
import { RecurringMistakeCard } from "@/features/essay/correction-actions";

// The mistake that keeps coming back in the essays, as one suggestion to practise; nothing when there is none
export const TodayMistakes: FC = () => {
  const { essays } = useFeatures();
  const { recurringData } = useRecurringMistakes(undefined, !!essays);
  const top = recurringData?.[0];

  if (!essays || !top) return null;

  return (
    <div className="w-full max-w-2xl">
      <RecurringMistakeCard mistake={top} />
    </div>
  );
};
