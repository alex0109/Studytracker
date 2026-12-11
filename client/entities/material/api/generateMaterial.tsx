import axios from "axios";
import { IMaterialCreateResponse } from "../model";

// A question the AI asks before it writes; options are ready answers to tap, the user may also write their own
export interface IClarifyingQuestion {
  text: string;
  options: string[];
}

export interface IMaterialGenerateAnswer {
  question: string;
  answer: string;
}

export interface IMaterialGenerate {
  // What the material is about, in the user's words
  request: string;
  answers: IMaterialGenerateAnswer[];
  // The user wants no questions: the AI writes with what it has
  skipQuestions: boolean;
  // One id for every retry of this request: a lost answer can't make a second material
  requestId: string;
  locale: string;
}

// Either the AI's questions (nothing is made yet) or the new material with notes, questions and a dictionary
export interface IMaterialGenerateResult {
  questions: IClarifyingQuestion[] | null;
  material: IMaterialCreateResponse | null;
  notesCreated: number;
  questionsCreated: number;
  wordsCreated: number;
}

export const generateMaterial = async (
  token: string | undefined,
  body: IMaterialGenerate,
): Promise<IMaterialGenerateResult> =>
  (
    await axios.post(`${process.env.NEXT_PUBLIC_API_HTTP}/ai/materials/generate`, body, {
      headers: { Authorization: `Bearer ${token}` },
    })
  ).data;
