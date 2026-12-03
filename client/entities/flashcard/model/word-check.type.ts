import { AnswerLanguageEnum, FlashcardExerciseEnum } from "./flashcard-exercise.type";
import { IFlashcardReviewResponse } from "./flashcard-review-response.type";

// Same names as the backend WordCheckVerdict
export type WordCheckVerdict = "Correct" | "Partly" | "Incorrect" | "WrongLanguage";

export interface IWordCheck {
  // Made by the client once per answer: sending it again is the same check, charged once
  id: string;
  entryId: string;
  exercise: FlashcardExerciseEnum;
  language: AnswerLanguageEnum;
  answer: string;
  durationMs?: number;
}

// A red-pen mark with its place in the answer (UTF-16 offsets, end exclusive)
export interface IWordCheckCorrection {
  index: number;
  start: number;
  end: number;
  original: string;
  correction: string;
  explanation: string;
  category: "Grammar" | "Vocabulary" | "Spelling" | "Punctuation" | "Style" | "WordOrder";
  ruleCode: string;
  severity: "Minor" | "Major";
  questionId?: string | null;
}

export interface IWordCheckResult {
  id: string;
  exercise: FlashcardExerciseEnum;
  language: AnswerLanguageEnum;
  answer: string;
  verdict: WordCheckVerdict;
  corrections: IWordCheckCorrection[];
  comment: string;
  wordUsed?: boolean | null;
  rightMeaning?: boolean | null;
  example?: string | null;
  missing?: string | null;
  modelDefinition?: string | null;
  // None when the answer was in another language
  review?: IFlashcardReviewResponse | null;
}

export interface IWordCheckCard {
  questionId: string;
  materialId: string;
  created: boolean;
}
