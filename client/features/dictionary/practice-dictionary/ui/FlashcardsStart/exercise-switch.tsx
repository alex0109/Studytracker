"use client";

import { FC } from "react";
import { SessionExerciseEnum } from "@/entities/flashcard";
import { useTranslation } from "@/shared/i18n";
import { SegmentedControl } from "@/shared/ui";

const OPTIONS = [SessionExerciseEnum.Cards, SessionExerciseEnum.Typing, SessionExerciseEnum.Mixed, SessionExerciseEnum.Ai];

// "Cards / Type the word / Mixed"; what the chosen one does is said right under it
export const ExerciseSwitch: FC<{ value: SessionExerciseEnum; onChange: (value: SessionExerciseEnum) => void }> = ({
  value,
  onChange,
}) => {
  const { t } = useTranslation();

  return (
    <SegmentedControl
      label={t("flashcards.exercise.label")}
      value={value}
      onChange={onChange}
      className="max-w-[460px]"
      options={OPTIONS.map((option) => ({
        value: option,
        label: t(`flashcards.exercise.${option}`),
        hint: t(`flashcards.exercise.${option}Hint`),
      }))}
    />
  );
};
