import axios from "axios";
import { IEssay } from "../model";

const auth = (token: string | undefined) => ({ headers: { Authorization: `Bearer ${token}` } });

// Starts the server's timer of the draft; a second call returns the same end
export const startEssayExam = async (token: string | undefined, essayId: string, draftId: string): Promise<IEssay> =>
  (await axios.post(`${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}/drafts/${draftId}/exam`, null, auth(token))).data;

// Picks three words of the essay's material for this draft; a second call returns the same words
export const takeEssayChallenge = async (token: string | undefined, essayId: string, draftId: string): Promise<IEssay> =>
  (await axios.post(`${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}/drafts/${draftId}/challenge`, null, auth(token))).data;
