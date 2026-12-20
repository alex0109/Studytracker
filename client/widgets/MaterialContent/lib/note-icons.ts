import { IconType } from "react-icons";
import { LuFeather, LuNotebookPen, LuPencil, LuScrollText } from "react-icons/lu";
import { NoteTypeEnum } from "@/entities/note";

// The icon of each note kind, shown in the material's notes list and the create tiles
export const NOTE_TYPE_ICONS: Partial<Record<NoteTypeEnum, IconType>> = {
  [NoteTypeEnum.text]: LuNotebookPen,
  [NoteTypeEnum.drawing]: LuPencil,
  [NoteTypeEnum.summary]: LuScrollText,
  [NoteTypeEnum.essay]: LuFeather,
};
