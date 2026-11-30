// A quick check after a forgotten word: a practice step, nothing is saved
// Term: the card showed the translation first, so the word itself is picked
export type WordQuizKind = "Translation" | "Synonym" | "Term";

export interface IWordQuizOption {
  text: string;
  isCorrect: boolean;
}

export interface IWordQuiz {
  entryId: string;
  kind: WordQuizKind;
  term: string;
  article?: string | null;
  // What a Term quiz shows
  translation: string;
  // In the order to show; empty when the user has no other words to mix in
  options: IWordQuizOption[];
}
