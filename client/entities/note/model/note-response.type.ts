import { RichTextDocument } from "@/shared/types";
import { NoteTypeEnum } from "./note-type.type";
import { IDrawingContent } from "./drawing-content.type";
import { IEssayReview } from "./essay-review.type";

export interface INoteResponse {
  id: string;
  materialId: string;
  title: string;
  type: NoteTypeEnum;
  textContent?: RichTextDocument;
  drawingContent?: IDrawingContent;
  // Essays only
  essayTask?: string | null;
  // The exam it is written for, like "Ielts/B2/Letter"; null is a general essay
  essayFormat?: string | null;
  essayReview?: IEssayReview | null;
  // Set when the essays section is on and this essay moved there
  movedToEssayId?: string | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}
