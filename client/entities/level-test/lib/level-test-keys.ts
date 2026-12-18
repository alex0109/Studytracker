export const levelTestKeys = {
  all: ["level-test"] as const,

  languages: () => [...levelTestKeys.all, "languages"] as const,

  myLevels: () => [...levelTestKeys.all, "my-levels"] as const,
};
