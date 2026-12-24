// A sentence-training drill. Verdict, category and severity names match the backend; kept local so the entity
// does not depend on the flashcards entity
export type SentenceTaskType = "Word" | "Rule" | "Situation";

export type SentenceDrillVerdict = "Correct" | "Partly" | "Incorrect" | "WrongLanguage";

export type SentenceDrillCategory = "Grammar" | "Vocabulary" | "Spelling" | "Punctuation" | "Style" | "WordOrder";

// A task the trainer issues, with no AI. The client shows it and sends it back to be checked
export interface ISentenceTask {
  taskType: SentenceTaskType;
  language: string;
  languageName: string;
  level?: string | null;
  // Word task
  word?: string | null;
  translation?: string | null;
  // Rule task: a taxonomy code the client localizes
  ruleCode?: string | null;
  // Situation task: the key (echoed on check) and the prompt in the interface language
  situationKey?: string | null;
  prompt?: string | null;
}

export interface ISentenceDrillCheck {
  // Made by the client once per answer: sending it again is the same check, charged once
  id: string;
  taskType: SentenceTaskType;
  language: string;
  word?: string | null;
  translation?: string | null;
  ruleCode?: string | null;
  situationKey?: string | null;
  taskText?: string | null;
  answer: string;
  durationMs?: number;
}

// A red-pen mark with its place in the answer (UTF-16 offsets, end exclusive)
export interface ISentenceDrillCorrection {
  index: number;
  start: number;
  end: number;
  original: string;
  correction: string;
  explanation: string;
  category: SentenceDrillCategory;
  ruleCode: string;
  severity: "Minor" | "Major";
  questionId?: string | null;
}

export interface ISentenceDrillResult {
  id: string;
  taskType: SentenceTaskType;
  language: string;
  answer: string;
  verdict: SentenceDrillVerdict;
  corrections: ISentenceDrillCorrection[];
  comment: string;
  // Only the word task fills these in
  wordUsed?: boolean | null;
  rightMeaning?: boolean | null;
  example?: string | null;
}

export interface ISentenceDrillCard {
  questionId: string;
  materialId: string;
  created: boolean;
}
