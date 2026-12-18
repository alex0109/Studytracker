import type { ILibraryItemSummary } from "@/entities/library/@x/level-test";

export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

// As the API names them
export type LevelTestSkill = "Grammar" | "Vocabulary" | "Reading";
export type LevelTestSkillRelation = "Even" | "Strength" | "Weakness";

// The choice for "I don't know": counted as a wrong answer
export const DONT_KNOW = -1;

export interface ILevelTestLanguage {
  language: string;
  questions: number;
}

export interface ILevelTestQuestion {
  id: string;
  skill: LevelTestSkill;
  // The reading text of a reading question
  text?: string | null;
  stem: string;
  options: string[];
}

export interface ILevelTestTopic {
  key: string;
  // By interface language: "uk", "en-GB", "nb"
  names: Record<string, string>;
}

export interface ILevelTestSkillResult {
  skill: LevelTestSkill;
  answered: number;
  correct: number;
  level: string;
  relation: LevelTestSkillRelation;
}

export interface ILevelTestWritingTask {
  level: string;
  task: string;
  minWords: number;
  maxWords: number;
}

export interface ILevelWritingResult {
  level: string;
  closerTo?: string | null;
  comment: string;
  strengths: string[];
  improvements: string[];
  feedbackLanguage: string;
  checkedAt: string;
}

export interface ILevelTestResult {
  level: CefrLevel;
  // "B1" + "B2" reads as "B1, closer to B2"
  closerTo?: string | null;
  answered: number;
  correct: number;
  finishedAt: string;
  skills: ILevelTestSkillResult[];
  weakTopics: ILevelTestTopic[];
  strongTopics: ILevelTestTopic[];
  materials: ILibraryItemSummary[];
  writingTask?: ILevelTestWritingTask | null;
  writing?: ILevelWritingResult | null;
}

export interface ILevelTestState {
  attemptId: string;
  language: string;
  // Only in a guest's start: the one key to the attempt, kept in this browser
  token?: string | null;
  finished: boolean;
  claimed: boolean;
  question?: ILevelTestQuestion | null;
  answered: number;
  minQuestions: number;
  maxQuestions: number;
  result?: ILevelTestResult | null;
}

export interface ILanguageLevel {
  language: string;
  level: string;
  closerTo?: string | null;
  writingLevel?: string | null;
  measuredAt: string;
  attemptId?: string | null;
  summary: string;
}

// The attempt this browser is on, so a reload or a sign-in goes on with it
export interface IStoredLevelTest {
  attemptId: string;
  language: string;
  token?: string | null;
}
