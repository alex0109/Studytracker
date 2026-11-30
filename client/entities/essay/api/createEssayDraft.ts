import axios from "axios";
import { IEssay } from "../model";

// A new draft that starts from the text of the last submitted one
export const createEssayDraft = async (token: string | undefined, essayId: string): Promise<IEssay> => {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}/drafts`, null, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};
