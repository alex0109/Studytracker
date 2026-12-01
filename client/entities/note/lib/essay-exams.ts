// Language exams an essay can be written for. The backend checks an essay with the exam's own rules
// when its format is set; names and task texts are in the exam's language and never translated

export type EssayExam = "Dtz" | "Dtb" | "Norskprove" | "Ielts" | "Goethe";
export type EssayKind = "Essay" | "Letter";
export type EssayLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export interface IEssayFormat {
  exam: EssayExam;
  level: EssayLevel;
  kind: EssayKind;
}

interface IExamInfo {
  // The exam's own name, never translated
  name: string;
  short: string;
  // Language of the exam, in that language
  language: string;
  levels: EssayLevel[];
  kinds: EssayKind[];
  // What the exam expects, per kind: minutes and a minimum of words (null when the exam sets none)
  facts: Record<EssayKind, { minutes: number | null; minWords: (level: EssayLevel) => number | null }>;
}

export const ESSAY_EXAMS: Record<EssayExam, IExamInfo> = {
  Dtz: {
    name: "Deutsch-Test für Zuwanderer",
    short: "DTZ",
    language: "Deutsch",
    levels: ["A2", "B1"],
    kinds: ["Letter"],
    facts: {
      Letter: { minutes: 30, minWords: () => null },
      Essay: { minutes: null, minWords: () => null },
    },
  },
  Dtb: {
    name: "Deutsch-Test für den Beruf B2",
    short: "DTB",
    language: "Deutsch",
    levels: ["B2"],
    kinds: ["Letter"],
    facts: {
      Letter: { minutes: 30, minWords: () => null },
      Essay: { minutes: null, minWords: () => null },
    },
  },
  Norskprove: {
    name: "Norskprøve",
    short: "Norskprøve",
    language: "Norsk",
    levels: ["A1", "A2", "B1", "B2"],
    kinds: ["Essay", "Letter"],
    facts: {
      Letter: { minutes: null, minWords: (level) => (level === "B1" || level === "B2" ? 80 : null) },
      Essay: { minutes: null, minWords: (level) => (level === "A1" ? null : 80) },
    },
  },
  Ielts: {
    name: "IELTS General Training",
    short: "IELTS",
    language: "English",
    levels: ["B1", "B2"],
    kinds: ["Essay", "Letter"],
    facts: {
      Letter: { minutes: 20, minWords: () => 150 },
      Essay: { minutes: 40, minWords: () => 250 },
    },
  },
  // Topics for it come from the essays section's library; the picker of essay notes does not offer it
  Goethe: {
    name: "Goethe-Zertifikat",
    short: "Goethe",
    language: "Deutsch",
    levels: ["B1", "B2", "C1"],
    kinds: ["Essay", "Letter"],
    facts: {
      Letter: { minutes: 20, minWords: (level) => (level === "B1" ? 80 : level === "B2" ? 100 : 120) },
      Essay: { minutes: 50, minWords: (level) => (level === "B1" ? 80 : level === "B2" ? 150 : 230) },
    },
  },
};

const isExam = (value: string): value is EssayExam => value in ESSAY_EXAMS;

// "Ielts/B2/Letter", as the backend stores it; anything else is a general essay
export const parseEssayFormat = (code?: string | null): IEssayFormat | null => {
  const [exam, level, kind] = code?.split("/") ?? [];
  if (!exam || !isExam(exam)) return null;
  const info = ESSAY_EXAMS[exam];
  if (!info.levels.includes(level as EssayLevel) || !info.kinds.includes(kind as EssayKind)) return null;
  return { exam, level: level as EssayLevel, kind: kind as EssayKind };
};
