import { IconType } from "react-icons";
import {
  LuBookOpen,
  LuClipboardCheck,
  LuFileText,
  LuGraduationCap,
  LuHeadphones,
  LuLightbulb,
  LuMonitorPlay,
  LuNewspaper,
  LuPenTool,
  LuPlay,
} from "react-icons/lu";
import type { MaterialTypeEnum } from "../model";

// One icon per kind of material, the same in the materials list and wherever a material is picked
export const MATERIAL_TYPE_ICONS: Record<`${MaterialTypeEnum}`, IconType> = {
  article: LuNewspaper,
  video: LuPlay,
  practice: LuPenTool,
  test: LuClipboardCheck,
  lecture: LuGraduationCap,
  book: LuBookOpen,
  course: LuMonitorPlay,
  podcast: LuHeadphones,
  document: LuFileText,
  topic: LuLightbulb,
};
