import axios from "axios";
import { ILanguageLevel, ILevelTestLanguage, ILevelTestState, ILevelWritingResult } from "../model";

const BASE = `${process.env.NEXT_PUBLIC_API_HTTP}/level-test`;

// The test is open to guests: their attempt is opened with its token instead of an account
const headers = (token: string | undefined, attemptToken?: string | null) => ({
  headers: {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(attemptToken ? { "X-Level-Test-Token": attemptToken } : {}),
  },
});

export const getLevelTestLanguages = async (): Promise<ILevelTestLanguage[]> =>
  (await axios.get(`${BASE}/languages`)).data;

export const startLevelTest = async (token: string | undefined, language: string): Promise<ILevelTestState> =>
  (await axios.post(`${BASE}/attempts`, { language }, headers(token))).data;

export const getLevelTest = async (
  token: string | undefined,
  attemptId: string,
  attemptToken?: string | null,
): Promise<ILevelTestState> => (await axios.get(`${BASE}/attempts/${attemptId}`, headers(token, attemptToken))).data;

export const answerLevelTest = async (
  token: string | undefined,
  attemptId: string,
  itemId: string,
  choice: number,
  attemptToken?: string | null,
): Promise<ILevelTestState> =>
  (await axios.post(`${BASE}/attempts/${attemptId}/answers`, { itemId, choice }, headers(token, attemptToken))).data;

export const claimLevelTest = async (
  token: string | undefined,
  attemptId: string,
  attemptToken: string,
): Promise<ILevelTestState> =>
  (await axios.post(`${BASE}/attempts/${attemptId}/claim`, null, headers(token, attemptToken))).data;

export const submitLevelWriting = async (
  token: string | undefined,
  attemptId: string,
  text: string,
): Promise<ILevelWritingResult> => (await axios.post(`${BASE}/attempts/${attemptId}/writing`, { text }, headers(token))).data;

export const getMyLanguageLevels = async (token: string | undefined): Promise<ILanguageLevel[]> =>
  (await axios.get(`${BASE}/levels`, headers(token))).data;

export const deleteMyLanguageLevel = async (token: string | undefined, language: string): Promise<void> => {
  await axios.delete(`${BASE}/levels/${encodeURIComponent(language)}`, headers(token));
};
