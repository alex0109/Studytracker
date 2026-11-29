export interface IWordUsageExample {
  // In the language of the word
  sentence: string;
  translation: string;
  // Where you would say it
  situation: string;
}

// One form: "я" → "jeg går"; the label is in the explanation language, the form in the word's own
export interface IWordForm {
  label: string;
  form: string;
}

// A tense or a category, like the past tense or the plural
export interface IWordFormGroup {
  title: string;
  forms: IWordForm[];
  // Only for an irregular or tricky form
  note?: string | null;
}

export interface IWordForms {
  // How the word changes, in one sentence
  summary: string;
  groups: IWordFormGroup[];
}

// Everyday use of a dictionary word; shown once, never saved
export interface IWordExplanation {
  term: string;
  meaning: string;
  examples: IWordUsageExample[];
  collocations: string[];
  tip?: string | null;
  forms?: IWordForms | null;
}
