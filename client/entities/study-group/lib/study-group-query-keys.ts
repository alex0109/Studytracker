export const studyGroupKeys = {
  all: ["study-groups"] as const,

  list: () => [...studyGroupKeys.all, "list"] as const,

  detail: (id: string) => [...studyGroupKeys.all, "detail", id] as const,

  invite: (token: string) => [...studyGroupKeys.all, "invite", token] as const,
};
