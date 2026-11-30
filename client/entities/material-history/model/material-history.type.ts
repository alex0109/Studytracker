// The history of one material, as the server sends it. Dates without time are the user's own days
// ("yyyy-MM-dd"); moments are UTC ISO strings

export type MilestoneType =
  | "FirstSession"
  | "ActiveDays"
  | "WordsAdded"
  | "WordsLearned"
  | "Essays"
  | "Mastery"
  | "Streak"
  | "Returned"
  | "Completed";

export interface IMilestone {
  id: string;
  type: MilestoneType;
  // Which step of its kind; for "Returned" the day number of the return
  threshold: number;
  achievedAt: string;
  // Reached before the history was recorded live: shown, never offered for sharing
  isBackfilled: boolean;
  awardedAt: string;
}

export interface IWreath {
  leaves: number;
  maxLeaves: number;
  isClosed: boolean;
  hasGoldLeaf: boolean;
}

export interface IMaterialHistorySummary {
  activeSeconds: number;
  sessions: number;
  activeDays: number;
  questionsAnswered: number;
  questionsCorrect: number;
  cardsReviewed: number;
  cardsRemembered: number;
  wordsAdded: number;
  wordsLearned: number;
  essaysChecked: number;
  masteryPercent: number;
  currentStreakDays: number;
  longestStreakDays: number;
  firstStudiedOn: string | null;
  lastStudiedOn: string | null;
}

export interface IMaterialHistoryDay {
  date: string;
  events: number;
  activeSeconds: number;
  sessions: number;
  questionsAnswered: number;
  questionsCorrect: number;
  cardsReviewed: number;
  cardsRemembered: number;
  wordsAdded: number;
  wordsLearned: number;
  essaysChecked: number;
  masteryPercent: number;
}

export interface IHistoryHardWord {
  entryId: string;
  term: string;
  translation: string;
  misses: number;
  answers: number;
}

export interface IEssaySnapshot {
  noteId: string;
  title: string;
  writtenAt: string;
  checkedAt: string;
  wordCount: number;
  uniqueWords: number;
  score: number;
  errors: number;
  // Set only for essays written for an exam
  format: string | null;
  examResult: string | null;
}

export interface IMaterialHistory {
  materialId: string;
  today: string;
  from: string;
  to: string;
  recordedSince: string | null;
  // Part of it was rebuilt from before the recording started
  isPartial: boolean;
  summary: IMaterialHistorySummary;
  // Only days with something done, oldest first
  days: IMaterialHistoryDay[];
  // Newest first
  timeline: IMilestone[];
  hardestWords: IHistoryHardWord[];
  essays: { first: IEssaySnapshot | null; latest: IEssaySnapshot | null };
  wreath: IWreath;
}

export interface IMaterialMilestones {
  milestones: IMilestone[];
  wreath: IWreath;
}

export interface IFeatures {
  materialHistory: boolean;
  shareCards: boolean;
  // The essays section; off keeps essays inside materials
  essays?: boolean;
}
