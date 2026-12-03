import type { ILibraryItemSummary } from "@/entities/library/@x/onboarding";
import type { MaterialFirstScreenEnum, MaterialTypeEnum } from "@/entities/material/@x/onboarding";

// Same names as the backend enums
export enum OnboardingSubjectEnum {
  Language = "Language",
  Exam = "Exam",
  School = "School",
  Programming = "Programming",
  Other = "Other",
}

export enum OnboardingGoalEnum {
  Exam = "Exam",
  Work = "Work",
  Study = "Study",
  Personal = "Personal",
}

export interface IOnboardingAnswers {
  step: number;
  subject?: OnboardingSubjectEnum | null;
  targetLanguage?: string | null;
  nativeLanguage?: string | null;
  goal?: OnboardingGoalEnum | null;
  examFormat?: string | null;
  // yyyy-mm-dd
  examDate?: string | null;
  level?: string | null;
}

export interface IOnboardingState extends IOnboardingAnswers {
  // Off for this user: nothing of it shows
  enabled: boolean;
  // A new user: the questionnaire opens by itself
  showFlow: boolean;
  // Someone who already studies: a card on Today offers it
  showCard: boolean;
  hasMaterial: boolean;
  materialId?: string | null;
  completedAt?: string | null;
  skippedAt?: string | null;
  cardDismissedAt?: string | null;
}

export interface IOnboardingRecommendations {
  items: ILibraryItemSummary[];
  // What to make from a template when nothing fits
  templateType: MaterialTypeEnum;
  hasMaterial: boolean;
}

export interface IOnboardingSetup {
  libraryItemId?: string;
  materialType?: MaterialTypeEnum;
  title?: string;
  requestId: string;
}

export interface IOnboardingSetupResult {
  materialId: string;
  fromLibrary: boolean;
  firstScreen?: MaterialFirstScreenEnum | null;
  startNoteId?: string | null;
  startDictionaryId?: string | null;
  deadlineSet: boolean;
}
