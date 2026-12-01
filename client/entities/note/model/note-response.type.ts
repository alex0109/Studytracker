import { RichTextDocument } from "@/shared/types";
import { NoteTypeEnum } from "./note-type.type";
import { IDrawingContent } from "./drawing-content.type";

export interface INoteResponse {
  id: string;
  materialId: string;
  title: string;
  type: NoteTypeEnum;
  textContent?: RichTextDocument;
  drawingContent?: IDrawingContent;
  // An essay note left from before the essays section: where its essay is now
  movedToEssayId?: string | null;
  order: number;
  // Came from the library material the copy follows; can't be changed while the copy is locked
  isSynced?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
