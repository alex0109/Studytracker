import { IFlashcardProgress } from "./flashcard-progress.type";
import { FlashcardRatingEnum } from "./flashcard-rating.type";
import { ExerciseVerdictEnum, FlashcardExerciseEnum } from "./flashcard-exercise.type";

export interface IFlashcardReviewResponse {
  id: string;
  sessionId?: string;
  entryId: string;
  rating: FlashcardRatingEnum;
  exercise?: FlashcardExerciseEnum;
  verdict?: ExerciseVerdictEnum | null;
  // "I was right": counted as known for the learner, never for group points
  overridden?: boolean;
  reviewedAt: Date;
  progress?: IFlashcardProgress;
}
