import { SentenceTaskType } from "../model";

// React Query keys for sentence-drill tasks
export const sentenceDrillKeys = {
  all: ["sentence-drills"] as const,
  task: (type: SentenceTaskType, language?: string | null, ruleCode?: string | null) =>
    [...sentenceDrillKeys.all, "task", type, language ?? null, ruleCode ?? null] as const,
};
