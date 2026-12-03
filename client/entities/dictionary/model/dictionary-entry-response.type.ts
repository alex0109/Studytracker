import type { IFlashcardProgress } from "@/entities/flashcard/@x/dictionary";
import { PartOfSpeechEnum } from "./part-of-speech.type";

export interface IDictionaryEntryResponse {
  id: string;
  dictionaryId: string;
  // Came from the library material the copy follows; can't be changed while the copy is locked
  isSynced?: boolean;
  term: string;
  translation: string;
  transcription?: string;
  partOfSpeech?: PartOfSpeechEnum;
  article?: string | null;
  grammarInfo?: string;
  example?: string;
  exampleTranslation?: string;
  note?: string;
  synonyms: string[];
  // The learner's own other right answers for typing the word
  alternatives?: string[];
  position: number;
  isArchived: boolean;
  progress?: IFlashcardProgress;
  createdAt: Date;
  updatedAt: Date;
}
