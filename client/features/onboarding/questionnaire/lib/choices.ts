import { IconType } from "react-icons";
import {
  LuBriefcase,
  LuCode,
  LuGraduationCap,
  LuHeart,
  LuLanguages,
  LuNotebookPen,
  LuSchool,
  LuSparkles,
  LuTrophy,
} from "react-icons/lu";
import { OnboardingGoalEnum, OnboardingSubjectEnum } from "@/entities/onboarding";

export const SUBJECTS: { value: OnboardingSubjectEnum; icon: IconType }[] = [
  { value: OnboardingSubjectEnum.Language, icon: LuLanguages },
  { value: OnboardingSubjectEnum.Exam, icon: LuGraduationCap },
  { value: OnboardingSubjectEnum.School, icon: LuSchool },
  { value: OnboardingSubjectEnum.Programming, icon: LuCode },
  { value: OnboardingSubjectEnum.Other, icon: LuSparkles },
];

export const GOALS: { value: OnboardingGoalEnum; icon: IconType }[] = [
  { value: OnboardingGoalEnum.Exam, icon: LuTrophy },
  { value: OnboardingGoalEnum.Work, icon: LuBriefcase },
  { value: OnboardingGoalEnum.Study, icon: LuNotebookPen },
  { value: OnboardingGoalEnum.Personal, icon: LuHeart },
];

// The languages most learnt here get their own button; the rest are in a list
export const POPULAR_LANGUAGES = ["nb", "de", "en-GB"];

export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

// Language exams by the language they are in
export const EXAMS_BY_LANGUAGE: Record<string, string[]> = {
  de: ["Dtz", "Dtb", "Goethe"],
  nb: ["Norskprove"],
  "en-GB": ["Ielts"],
};

// The steps of the questions; the level is asked of languages only
export type QuestionStep = "subject" | "goal" | "level";
export const questionSteps = (isLanguage: boolean): QuestionStep[] =>
  isLanguage ? ["subject", "goal", "level"] : ["subject", "goal"];
