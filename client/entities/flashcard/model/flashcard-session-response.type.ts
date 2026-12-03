import type { IDictionaryEntryResponse } from "@/entities/dictionary/@x/flashcard";
import { FlashcardSessionModeEnum } from "./flashcard-session-mode.type";
import { AnswerLanguageEnum, FlashcardExerciseEnum, SessionExerciseEnum } from "./flashcard-exercise.type";

export interface IFlashcardSessionResponse {
  id: string;
  // Null for a session of the whole "Today" queue
  dictionaryId: string | null;
  scope?: "Dictionary" | "Today";
  mode: FlashcardSessionModeEnum;
  cardsTotal: number;
  cards: IDictionaryEntryResponse[];
  exercise?: SessionExerciseEnum;
  // How each card is practised, by entry id; a card missing here is a card
  exercises?: Record<string, FlashcardExerciseEnum>;
  // AI exercises were offered: quota, trial or allowed credits could pay when the session started
  aiAvailable?: boolean;
  // Where a definition starts: the learner's own language up to A2, the word's from B1
  definitionLanguage?: AnswerLanguageEnum;
  level?: string | null;
  startedAt: Date;
  finishedAt?: Date;
}
