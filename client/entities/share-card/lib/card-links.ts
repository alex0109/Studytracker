import type { CardFormat } from "../model";

// Where a card lives; the page of a card and the "join" link are on the site itself
export const cardPagePath = (slug: string) => `/c/${slug}`;

export const cardImagePath = (slug: string, format: CardFormat, language: string) =>
  `/api/cards/${slug}/image?format=${format}&lang=${encodeURIComponent(language)}`;

export const joinPath = (referralCode: string) => `/r/${referralCode}`;

export const CARD_SIZES: Record<CardFormat, { width: number; height: number }> = {
  story: { width: 1080, height: 1920 },
  post: { width: 1080, height: 1350 },
};

// Every metric a card can show, in the order the editor lists them; only the title is on at first
export const CARD_METRICS = [
  "MaterialTitle",
  "Wreath",
  "Mastery",
  "WordsLearned",
  "TimeSpent",
  "ActiveDays",
  "Streak",
  "Sessions",
  "Answers",
  "WordsAdded",
  "EssayScore",
] as const;

// What a month or year recap can show
export const RECAP_METRICS = [
  "MaterialTitle",
  "Wreath",
  "TimeSpent",
  "WordsLearned",
  "ActiveDays",
  "Streak",
  "Sessions",
  "Answers",
  "WordsAdded",
  "MostReviewedWord",
  "HardestWord",
] as const;

export const isRecap = (template: string) => template === "MonthlyRecap" || template === "YearRecap";
