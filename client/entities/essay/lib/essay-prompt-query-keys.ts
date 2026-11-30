export const essayPromptKeys = {
  all: ["essayPrompts"] as const,

  list: (language: string, level?: string) => [...essayPromptKeys.all, language, level ?? "all"] as const,
};
