// Languages an essay can be written in: the backend's codes. Names are under "essays.languages" in the locales
export const ESSAY_LANGUAGES = ["de", "nb", "en-GB", "fr", "es", "it", "pl", "pt", "sv", "da", "uk"] as const;
export type EssayLanguage = (typeof ESSAY_LANGUAGES)[number];

export const ESSAY_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type EssayLevelCode = (typeof ESSAY_LEVELS)[number];

export const isEssayLanguage = (value?: string | null): value is EssayLanguage =>
  !!value && (ESSAY_LANGUAGES as readonly string[]).includes(value);
