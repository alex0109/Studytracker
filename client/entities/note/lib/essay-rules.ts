export type EssayScoreLevel = "excellent" | "good" | "adequate" | "partial" | "weak";

// Bands of the 0-100 scale the check uses
export const essayScoreLevel = (score: number): EssayScoreLevel =>
  score >= 90
    ? "excellent"
    : score >= 75
      ? "good"
      : score >= 60
        ? "adequate"
        : score >= 40
          ? "partial"
          : "weak";
