import type { IWreath, MilestoneType } from "@/entities/material-history/@x/share-card";

export type ShareCardTemplate = "ThenVsNow" | "Milestone" | "MonthlyRecap" | "YearRecap" | "EssayProgress";

// What of a history may be shown on a card; nothing is shown unless listed
export type HistoryMetric =
  | "MaterialTitle"
  | "Wreath"
  | "TimeSpent"
  | "Sessions"
  | "ActiveDays"
  | "Streak"
  | "WordsLearned"
  | "WordsAdded"
  | "Mastery"
  | "Answers"
  | "EssayScore"
  | "MostReviewedWord"
  | "HardestWord";

// The exact number, or only the step it reached when exact numbers are hidden
export interface IMetricValue {
  value?: number | null;
  atLeast?: number | null;
}

export interface ICardMetric {
  key: HistoryMetric;
  now: IMetricValue;
  then?: IMetricValue | null;
}

export interface ICardMaterial {
  title?: string | null;
  wreath?: IWreath | null;
  since?: string | null;
  metrics: ICardMetric[];
}

export interface ICardWord {
  term: string;
  answers: IMetricValue;
  misses?: IMetricValue | null;
}

// A month or year of study on the chosen materials
export interface ICardRecap {
  kind: "Month" | "Year";
  // "2026-11" or "2026"
  period: string;
  wreath?: IWreath | null;
  metrics: ICardMetric[];
  mostReviewedWord?: ICardWord | null;
  hardestWord?: ICardWord | null;
}

// Frozen at creation; the image and the public page are drawn from it only
export interface IShareCardSnapshot {
  version: number;
  template: ShareCardTemplate;
  createdAt: string;
  displayName?: string | null;
  referralCode: string;
  hideExactNumbers: boolean;
  materials: ICardMaterial[];
  milestone?: { type: MilestoneType; threshold: number; achievedAt: string } | null;
  recap?: ICardRecap | null;
  // Essay progress: scores only, never the essay's title or text
  essay?: ICardEssay | null;
}

export interface ICardEssay {
  language: string;
  format?: string | null;
  drafts: number;
  latestScore: IMetricValue;
  firstScore?: IMetricValue | null;
  latestResult?: string | null;
  firstResult?: string | null;
  reviewedAt: string;
}

export interface IShareCardCreate {
  template: ShareCardTemplate;
  materialIds: string[];
  visibleMetrics: HistoryMetric[];
  showDisplayName: boolean;
  hideExactNumbers: boolean;
  milestoneId?: string;
  // The month ("2026-11") or year ("2026") of a recap
  period?: string;
  // The essay of an essay progress card
  essayId?: string;
}

export interface IShareCard {
  id: string;
  slug: string;
  template: ShareCardTemplate;
  materialIds: string[];
  visibleMetrics: HistoryMetric[];
  showDisplayName: boolean;
  hideExactNumbers: boolean;
  snapshot: IShareCardSnapshot;
  createdAt: string;
  revokedAt: string | null;
}

export interface IPublicShareCard {
  slug: string;
  template: ShareCardTemplate;
  snapshot: IShareCardSnapshot;
  createdAt: string;
}

export type CardFormat = "story" | "post";
