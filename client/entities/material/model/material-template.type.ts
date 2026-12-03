import { MaterialTypeEnum } from "./material-type.type";
import { IMaterialResponse } from "./material-response.type";

// Same names as the backend MaterialTemplate: what a material made from scratch starts with
export enum MaterialTemplateEnum {
  None = "None",
  Test = "Test",
  LectureNotes = "LectureNotes",
  BookChapter = "BookChapter",
  CourseDictionary = "CourseDictionary",
  TopicPlan = "TopicPlan",
}

// Same names as the backend MaterialFirstScreen: where the learner lands right after creating it
export enum MaterialFirstScreenEnum {
  Text = "Text",
  VideoLink = "VideoLink",
  CreateQuestion = "CreateQuestion",
  Questions = "Questions",
  Note = "Note",
  Dictionary = "Dictionary",
}

export interface IMaterialTypeInfo {
  type: MaterialTypeEnum;
  template: MaterialTemplateEnum;
  firstScreen: MaterialFirstScreenEnum;
}

export interface IMaterialCreateResponse extends IMaterialResponse {
  firstScreen: MaterialFirstScreenEnum;
  startNoteId?: string | null;
  startDictionaryId?: string | null;
}

// A material just made, and what to open first
export interface ICreatedMaterial {
  materialId: string;
  firstScreen?: MaterialFirstScreenEnum;
  noteId?: string | null;
  dictionaryId?: string | null;
}
