export const materialHistoryKeys = {
  all: ["materialHistory"] as const,

  features: () => [...materialHistoryKeys.all, "features"] as const,

  history: (materialId: string) => [...materialHistoryKeys.all, "history", materialId] as const,

  milestones: (materialId: string) => [...materialHistoryKeys.all, "milestones", materialId] as const,
};
