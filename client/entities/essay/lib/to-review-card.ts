import type { IEssayReview } from "@/entities/note/@x/essay";
import { IEssayReviewResult } from "../model";

// The result card of essay notes reads this shape; the red-pen panel of the next phase replaces it
export const toReviewCard = (review: IEssayReviewResult, wordCount: number): IEssayReview => ({
  score: review.score ?? 0,
  criteria: review.criteria,
  strengths: review.strengths,
  improvements: review.improvements,
  corrections: review.corrections
    // A category the card does not know yet is shown as grammar
    .map((x) => ({
      original: x.original,
      correction: x.suggestion,
      explanation: x.explanation,
      category: x.category === "WordOrder" ? "Grammar" : x.category,
    })),
  wordCount,
  isTextTruncated: review.isTextTruncated,
  checkedAt: review.completedAt ?? review.createdAt,
  format: review.format,
  examResult: review.examResult,
});
