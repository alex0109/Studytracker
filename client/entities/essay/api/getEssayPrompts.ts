import axios from "axios";
import { IEssayPrompt } from "../model";

export const getEssayPrompts = async (token: string | undefined, language: string, level?: string): Promise<IEssayPrompt[]> => {
  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/essay-prompts`, {
    headers: { Authorization: `Bearer ${token}` },
    params: { language, level },
  });

  return res.data;
};
