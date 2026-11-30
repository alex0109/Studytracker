import axios from "axios";
import {
  ICorrectionCard,
  ICorrectionWordAdd,
  ICorrectionWordAdded,
  ICorrectionWordPreview,
  IRecurringCards,
  IRecurringMistake,
} from "../model";

const base = () => `${process.env.NEXT_PUBLIC_API_HTTP}/essays`;
const auth = (token: string | undefined) => ({ headers: { Authorization: `Bearer ${token}` } });

export const previewCorrectionWord = async (token: string | undefined, correctionId: string): Promise<ICorrectionWordPreview> =>
  (await axios.get(`${base()}/corrections/${correctionId}/dictionary`, auth(token))).data;

// A word already in any dictionary of the user is refused with 409 and its id
export const addCorrectionWord = async (
  token: string | undefined,
  correctionId: string,
  body: ICorrectionWordAdd,
): Promise<ICorrectionWordAdded> => (await axios.post(`${base()}/corrections/${correctionId}/dictionary`, body, auth(token))).data;

// One card per correction: asking again gives the same card (created: false)
export const makeCorrectionCard = async (token: string | undefined, correctionId: string): Promise<ICorrectionCard> =>
  (await axios.post(`${base()}/corrections/${correctionId}/flashcard`, null, auth(token))).data;

export const getRecurringMistakes = async (token: string | undefined, language?: string): Promise<IRecurringMistake[]> =>
  (await axios.get(`${base()}/mistakes`, { ...auth(token), params: language ? { language } : undefined })).data;

export const makeRecurringCards = async (token: string | undefined, language: string, ruleCode: string): Promise<IRecurringCards> =>
  (await axios.post(`${base()}/mistakes/flashcards`, { language, ruleCode }, auth(token))).data;
