import { IOption } from "./option.type";
import { QuestionDifficultyEnum } from "./question-difficulty";
import { QuestionTypeEnum } from "./question-type.type";
import { IQuestionProgress } from "./question-progress.type";

export interface IQuestionResponse {
  id: string;
  materialId: string;
  noteId?: string;
  title: string;
  answer?: string;
  questionType: QuestionTypeEnum;
  options: IOption[];
  questionDifficulty: QuestionDifficultyEnum;
  explanation?: string;
  // Second of the material's video where the answer is said
  videoSeconds?: number | null;
  version: number;
  isActive: boolean;
  // Came from the library material the copy follows; can't be changed while the copy is locked
  isSynced?: boolean;
  createdAt: Date;
  finishedAt: Date;
  progress?: IQuestionProgress | null;
}
