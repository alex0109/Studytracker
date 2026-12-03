import type { MaterialTypeEnum } from "@/entities/material/@x/library";
import type { NoteTypeEnum, IDrawingContent } from "@/entities/note/@x/library";
import type { QuestionTypeEnum } from "@/entities/question/@x/library";
import type { PartOfSpeechEnum } from "@/entities/dictionary/@x/library";
import type { RichTextDocument } from "@/shared/types";

// Same values as the backend enums
export enum LibraryRequestTypeEnum {
  Publish = "Publish",
  Update = "Update",
  Remove = "Remove",
}

export enum LibraryRequestStatusEnum {
  Pending = "Pending",
  Approved = "Approved",
  Rejected = "Rejected",
  Cancelled = "Cancelled",
}

// Why a request was declined: shown to the author in their language
export enum LibraryRejectionReasonEnum {
  Content = "Content",
  Title = "Title",
  Nickname = "Nickname",
  Other = "Other",
}

export interface ILibraryItemSummary {
  id: string;
  title: string;
  type: MaterialTypeEnum;
  authorNickname: string;
  notesCount: number;
  questionsCount: number;
  dictionariesCount: number;
  wordsCount: number;
  importsCount: number;
  // A language code or "other"; older materials may have none yet
  language?: string | null;
  // A1–C2
  level?: string | null;
  // An exam it prepares for, like "Norskprove"
  examFormat?: string | null;
  publishedAt: string;
  updatedAt: string;
  isMine: boolean;
  isImported: boolean;
  // "Start learning" opens what the user already has: a copy, or for the author their original
  hasMaterial: boolean;
}

// Where "Start learning" leads: a material among the user's own
export interface ILibraryStart {
  materialId: string;
  // Made just now; otherwise the copy (or the author's original) was already there
  isNew: boolean;
}

// Frozen content of a library material: shown as it was sent, never edited
export interface ILibrarySnapshot {
  title: string;
  type: MaterialTypeEnum;
  link?: string | null;
  content?: RichTextDocument | null;
  notes: {
    key: number;
    title: string;
    type: NoteTypeEnum;
    textContent?: RichTextDocument | null;
    drawingContent?: IDrawingContent | null;
    // Essays only
    essayTask?: string | null;
    // The exam it was written for, like "Ielts/B2/Letter"
    essayFormat?: string | null;
  }[];
  questions: {
    title: string;
    answer?: string | null;
    questionType: QuestionTypeEnum;
    questionDifficulty: string;
    explanation?: string | null;
    noteKey?: number | null;
    entryKey?: number | null;
    options: { name: string; position: number; isCorrect: boolean }[];
  }[];
  dictionaries: {
    title: string;
    description?: string | null;
    entries: {
      key: number;
      term: string;
      translation: string;
      transcription?: string | null;
      partOfSpeech?: PartOfSpeechEnum | null;
      article?: string | null;
      grammarInfo?: string | null;
      example?: string | null;
      exampleTranslation?: string | null;
      note?: string | null;
      synonyms: string[];
      position: number;
    }[];
  }[];
}

export interface ILibraryItem extends ILibraryItemSummary {
  content: ILibrarySnapshot;
  // The author's request about it that waits for review
  pendingRequest?: LibraryRequestTypeEnum | null;
}

export interface ILibraryPage {
  items: ILibraryItemSummary[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ILibraryPageParams {
  search?: string;
  type?: MaterialTypeEnum;
  language?: string;
  page: number;
}

export interface ILibraryRequest {
  id: string;
  type: LibraryRequestTypeEnum;
  status: LibraryRequestStatusEnum;
  materialId?: string | null;
  libraryItemId?: string | null;
  title: string;
  materialType: MaterialTypeEnum;
  authorNickname: string;
  comment?: string | null;
  rejectionReason?: LibraryRejectionReasonEnum | null;
  reviewComment?: string | null;
  // What the author suggested
  language?: string | null;
  level?: string | null;
  examFormat?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
}

export interface ILibraryRequestCreate {
  type: LibraryRequestTypeEnum;
  materialId?: string;
  libraryItemId?: string;
  authorNickname?: string;
  comment?: string;
  // Suggested labels; the library owner confirms them
  language?: string;
  level?: string;
  examFormat?: string;
}

// CEFR levels a library material can be labelled with
export const LIBRARY_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
