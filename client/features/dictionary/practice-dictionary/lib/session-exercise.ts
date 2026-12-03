"use client";

import { useState } from "react";
import { SessionExerciseEnum } from "@/entities/flashcard";

const KEY = "flashcards-exercise";
const EXERCISES = Object.values(SessionExerciseEnum);

const read = (): SessionExerciseEnum => {
  try {
    const value = window.localStorage.getItem(KEY);
    return EXERCISES.includes(value as SessionExerciseEnum) ? (value as SessionExerciseEnum) : SessionExerciseEnum.Cards;
  } catch {
    return SessionExerciseEnum.Cards;
  }
};

// Cards, typing or both: the user's habit, kept for the next sessions on this device
export const useSessionExercise = () => {
  const [exercise, setExercise] = useState<SessionExerciseEnum>(() =>
    typeof window === "undefined" ? SessionExerciseEnum.Cards : read(),
  );

  const change = (next: SessionExerciseEnum) => {
    setExercise(next);
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only
    }
  };

  return { exercise, setExercise: change };
};
