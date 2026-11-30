// Same names as the backend enum EssayTaskType
type TaskType = "Essay" | "FormalLetter" | "InformalLetter" | "Description" | "Other";

// A library topic, written in the essay's language
export interface IEssayPrompt {
  id: string;
  title: string;
  text: string;
  language: string;
  level?: string | null;
  taskType: TaskType;
  format?: string | null;
  minWords?: number | null;
  maxWords?: number | null;
  timeLimitMinutes?: number | null;
}

// A topic written by AI; nothing is stored until an essay is made from it
export interface IEssayTopic {
  title: string;
  task: string;
  language: string;
  level?: string | null;
  taskType: TaskType;
  format?: string | null;
  minWords?: number | null;
  maxWords?: number | null;
  timeLimitMinutes?: number | null;
}

export interface IEssayTopicGenerate {
  language: string;
  level?: string;
  taskType: TaskType;
  format?: string;
}
