import { ExerciseVerdictEnum } from "./flashcard-exercise.type";
import { IFlashcardReviewResponse } from "./flashcard-review-response.type";

export interface IFlashcardTyping {
  // Generated on the client, so a retried check is the same answer
  reviewId: string;
  entryId: string;
  answer: string;
  // The translation is typed instead of the word
  reversed?: boolean;
  durationMs?: number;
}

// Why the answer got its verdict, so the card can say what to fix
export type TypingReason =
  | "Exact"
  | "Equivalent"
  | "Casing"
  | "Diacritics"
  | "WrongArticle"
  | "MissingArticle"
  | "Typo"
  | "Different"
  | "Empty";

export interface IFlashcardTypingResult {
  verdict: ExerciseVerdictEnum;
  reason: TypingReason;
  // The right answer, with the article of a noun
  expected: string;
  // Letters of "expected" to mark: what was missed or mistyped
  highlight: number[];
  hint?: "nouns_capitalized" | null;
  review: IFlashcardReviewResponse;
}
