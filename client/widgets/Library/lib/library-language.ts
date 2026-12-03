import { EXPLANATION_LANGUAGES, OTHER_LANGUAGE } from "@/entities/profile";

// The name of a library material's language, in that language; "other" is said in the interface language
export const libraryLanguageName = (code: string | null | undefined, otherLabel: string) =>
  code === OTHER_LANGUAGE ? otherLabel : EXPLANATION_LANGUAGES.find((x) => x.code === code)?.name;

export const LIBRARY_LANGUAGE_CODES = [...EXPLANATION_LANGUAGES.map((x) => x.code), OTHER_LANGUAGE];
