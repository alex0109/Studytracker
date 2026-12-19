import { IconType } from "react-icons";
import { LuFeather, LuNotebookPen, LuPencil, LuScrollText } from "react-icons/lu";
import { NoteTypeEnum } from "@/entities/note";

// Material type icons live with the material entity, so other places can show the same ones
export { MATERIAL_TYPE_ICONS } from "@/entities/material";

export const NOTE_TYPE_ICONS: Partial<Record<NoteTypeEnum, IconType>> = {
  [NoteTypeEnum.text]: LuNotebookPen,
  [NoteTypeEnum.drawing]: LuPencil,
  [NoteTypeEnum.summary]: LuScrollText,
  [NoteTypeEnum.essay]: LuFeather,
};
