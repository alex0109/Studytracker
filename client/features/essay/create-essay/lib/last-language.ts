import { EssayLanguage, isEssayLanguage } from "@/entities/essay";

const KEY = "essays:last-language";

// The language of the last essay started here, so the picker opens on it. Storage may be off: then German
export const readLastLanguage = (): EssayLanguage => {
  try {
    const value = window.localStorage.getItem(KEY);
    return isEssayLanguage(value) ? value : "de";
  } catch {
    return "de";
  }
};

export const writeLastLanguage = (language: string) => {
  try {
    window.localStorage.setItem(KEY, language);
  } catch {
    // Private mode or full storage: the picker just opens on the default next time
  }
};
