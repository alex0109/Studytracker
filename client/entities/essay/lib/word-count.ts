// The backend's rule (EssayRules.CountWords), which decides: a word is a run of text between spaces or line breaks
// with at least one letter or digit. "e-mail", "don't", "z.B." and "2026" are one word each, "10 000" is two,
// a lone dash or "..." is none
export const countWords = (text: string): number =>
  text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

// Same as the backend: an essay this short gives nothing to judge
export const ESSAY_MIN_WORDS = 30;
