// Same names as the backend enums
export type EssayTaskType = "Essay" | "FormalLetter" | "InformalLetter" | "Description" | "Other";
export type EssayStatus = "Draft" | "InReview" | "Reviewed";
export type EssayReviewStatus = "Pending" | "Completed" | "Failed" | "Rejected";
export type EssayRejectReason = "TooShort" | "WrongLanguage" | "NotAnEssay";
export type EssayCriterionName = "TaskResponse" | "Coherence" | "Vocabulary" | "Grammar";
export type EssayCorrectionCategoryName =
  | "Grammar"
  | "Vocabulary"
  | "Spelling"
  | "Punctuation"
  | "Style"
  | "WordOrder";
export type EssayCorrectionSeverity = "Minor" | "Major";

export const ESSAY_TASK_TYPES: EssayTaskType[] = ["Essay", "FormalLetter", "InformalLetter", "Description", "Other"];
export const ESSAY_STATUSES: EssayStatus[] = ["Draft", "InReview", "Reviewed"];

export interface IEssayListItem {
  id: string;
  title: string;
  language?: string | null;
  level?: string | null;
  taskType: EssayTaskType;
  format?: string | null;
  status: EssayStatus;
  materialId?: string | null;
  materialTitle?: string | null;
  wordCount: number;
  score?: number | null;
  examResult?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IEssayDraft {
  id: string;
  versionNumber: number;
  // Plain text, paragraphs separated by line breaks
  text: string;
  wordCount: number;
  // Raised by every save; a save with an older one is refused
  version: number;
  submittedAt?: string | null;
  updatedAt: string;
  // Exam mode: kept by the server, so a refresh or another tab can't reset it
  examStartedAt?: string | null;
  examEndsAt?: string | null;
  // The challenge: dictionary words the learner set out to use
  challengeWords: IChallengeWord[];
}

export interface IChallengeWord {
  entryId: string;
  term: string;
  translation: string;
}

export interface IEssayDraftSummary {
  id: string;
  versionNumber: number;
  wordCount: number;
  submittedAt?: string | null;
  // Overall score of its completed review
  score?: number | null;
}

export interface IEssayDraftWithReview {
  draft: IEssayDraft;
  review?: IEssayReviewResult | null;
}

export interface IEssayCriterion {
  criterion: EssayCriterionName;
  score: number;
  comment: string;
  band?: number | null;
}

export interface IEssayCorrection {
  id: string;
  // UTF-16 offsets into the draft text, null when an old check's fragment was not found
  start?: number | null;
  end?: number | null;
  original: string;
  suggestion: string;
  explanation: string;
  category: EssayCorrectionCategoryName;
  ruleCode?: string | null;
  severity: EssayCorrectionSeverity;
  // Already made from it
  dictionaryEntryId?: string | null;
  questionId?: string | null;
}

export interface IEssayReviewResult {
  id: string;
  draftId: string;
  status: EssayReviewStatus;
  rejectReason?: EssayRejectReason | null;
  score?: number | null;
  criteria: IEssayCriterion[];
  strengths: string[];
  improvements: string[];
  corrections: IEssayCorrection[];
  format?: string | null;
  examResult?: string | null;
  feedbackLanguage?: string | null;
  isTextTruncated: boolean;
  // Copied from the check an essay note had before essays moved here
  isLegacy: boolean;
  // The text changed after this review
  isOutdated: boolean;
  // Exam mode: still written after the time was up
  writtenOvertime?: boolean;
  // Challenge words the review found in the text, in any form
  usedChallengeWords?: string[];
  createdAt: string;
  completedAt?: string | null;
}

export interface IEssay {
  id: string;
  title: string;
  language?: string | null;
  level?: string | null;
  taskType: EssayTaskType;
  format?: string | null;
  task?: string | null;
  promptId?: string | null;
  minWords?: number | null;
  maxWords?: number | null;
  timeLimitMinutes?: number | null;
  materialId?: string | null;
  materialTitle?: string | null;
  status: EssayStatus;
  draft: IEssayDraft;
  drafts: IEssayDraftSummary[];
  review?: IEssayReviewResult | null;
  createdAt: string;
  updatedAt: string;
  // The server's clock at the answer, for an exam countdown that doesn't trust the device
  serverTime: string;
  examOnExpiry: "Overtime" | "Lock";
  challengeAvailable: boolean;
}

export interface IEssayCreate {
  title?: string;
  language?: string;
  level?: string;
  taskType?: EssayTaskType;
  format?: string;
  promptId?: string;
  task?: string;
  minWords?: number | null;
  maxWords?: number | null;
  timeLimitMinutes?: number | null;
  materialId?: string;
}

// Missing fields are not changed; an empty string clears task, format or level
export interface IEssayUpdate {
  title?: string;
  language?: string;
  level?: string;
  taskType?: EssayTaskType;
  format?: string;
  task?: string;
}

export interface IEssayFilters {
  language?: string;
  status?: EssayStatus;
  taskType?: EssayTaskType;
  materialId?: string;
}

export interface IEssayDraftSaved {
  version: number;
  wordCount: number;
  updatedAt: string;
}

// What the server has, when another tab saved first
export interface IEssayDraftConflict {
  text: string;
  version: number;
  wordCount: number;
  updatedAt: string;
}

// locked: exam mode with locking, the time is up
export type EssayDraftSaveResult = { saved: IEssayDraftSaved } | { conflict: IEssayDraftConflict } | { locked: true };

export interface IExistingWord {
  entryId: string;
  term: string;
  translation: string;
  dictionaryId: string;
  dictionaryTitle: string;
  materialId: string;
  materialTitle: string;
}

// Where a word from a correction would go, and whether it is already in one of the user's dictionaries
export interface ICorrectionWordPreview {
  term: string;
  language?: string | null;
  existing?: IExistingWord | null;
  materialId?: string | null;
  materialTitle: string;
  createsMaterial: boolean;
  dictionaries: { id: string; title: string }[];
}

export interface ICorrectionWordAdd {
  term: string;
  translation: string;
  dictionaryId?: string;
}

export interface ICorrectionWordAdded {
  entryId: string;
  dictionaryId: string;
  materialId: string;
  materialTitle: string;
}

export interface ICorrectionCard {
  questionId: string;
  materialId: string;
  materialTitle: string;
  created: boolean;
}

// A rule broken in `essays` of the last `window` essays of a language
export interface IRecurringMistake {
  language: string;
  ruleCode: string;
  category: EssayCorrectionCategoryName;
  essays: number;
  window: number;
  lastSeenAt: string;
  examples: { correctionId: string; essayId: string; original: string; suggestion: string; explanation: string }[];
}

export interface IRecurringCards {
  created: number;
  existing: number;
  materialId?: string | null;
}

export type EssayAudioStatus = "Generating" | "Ready" | "Failed";

export interface IEssayAudio {
  status: EssayAudioStatus;
  // A short-lived link to the private recording
  url?: string | null;
}

export interface IEssayStats {
  essays: number;
  reviewedEssays: number;
  languages: { language: string; essays: number }[];
  points: {
    reviewId: string;
    essayId: string;
    language: string;
    format?: string | null;
    reviewedAt: string;
    score: number;
    examResult?: string | null;
    criteria: Partial<Record<EssayCriterionName, number>>;
  }[];
  topMistakes: { ruleCode: string; category: EssayCorrectionCategoryName; total: number; last30Days: number; previous30Days: number }[];
}
