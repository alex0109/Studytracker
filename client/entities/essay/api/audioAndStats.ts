import axios from "axios";
import { IEssayAudio, IEssayStats } from "../model";

const base = () => `${process.env.NEXT_PUBLIC_API_HTTP}/essays`;
const auth = (token: string | undefined) => ({ headers: { Authorization: `Bearer ${token}` } });

// Starts the reading of the corrected text (paid once) or returns the one there is
export const startEssayAudio = async (token: string | undefined, essayId: string, reviewId: string): Promise<IEssayAudio> =>
  (await axios.post(`${base()}/${essayId}/reviews/${reviewId}/audio`, null, auth(token))).data;

export const getEssayAudio = async (token: string | undefined, essayId: string, reviewId: string): Promise<IEssayAudio> =>
  (await axios.get(`${base()}/${essayId}/reviews/${reviewId}/audio`, auth(token))).data;

export const getEssayStats = async (token: string | undefined, language?: string): Promise<IEssayStats> =>
  (await axios.get(`${base()}/stats`, { ...auth(token), params: language ? { language } : undefined })).data;
