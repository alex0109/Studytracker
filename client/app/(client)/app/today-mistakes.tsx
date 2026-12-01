"use client";

import { FC } from "react";
import { useRecurringMistakes } from "@/entities/essay";
import { RecurringMistakeCard } from "@/features/essay/correction-actions";

// The mistake that keeps coming back in the essays, as one suggestion to practise; nothing when there is none
export const TodayMistakes: FC = () => {
  const { recurringData } = useRecurringMistakes();
  const top = recurringData?.[0];

  if (!top) return null;

  return (
    <div className="w-full max-w-2xl">
      <RecurringMistakeCard mistake={top} />
    </div>
  );
};
