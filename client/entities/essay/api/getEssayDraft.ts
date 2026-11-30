import axios from "axios";
import { IEssayDraftWithReview } from "../model";

export const getEssayDraft = async (token: string | undefined, essayId: string, draftId: string): Promise<IEssayDraftWithReview> =>
  (await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}/drafts/${draftId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })).data;
