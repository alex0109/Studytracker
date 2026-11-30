import { IEssayFilters } from "../model";

export const essayKeys = {
  all: ["essays"] as const,

  lists: () => [...essayKeys.all, "list"] as const,

  list: (filters: IEssayFilters) => [...essayKeys.lists(), filters] as const,

  detail: (essayId: string) => [...essayKeys.all, "detail", essayId] as const,

  review: (reviewId: string) => [...essayKeys.all, "review", reviewId] as const,

  draft: (draftId: string) => [...essayKeys.all, "draft", draftId] as const,

  audio: (reviewId: string) => [...essayKeys.all, "audio", reviewId] as const,

  stats: (language?: string) => [...essayKeys.all, "stats", language ?? "all"] as const,

  mistakes: (language?: string) => [...essayKeys.all, "mistakes", language ?? "all"] as const,

  wordPreview: (correctionId: string) => [...essayKeys.all, "word-preview", correctionId] as const,
};
