import axios from "axios";
import { IWordQuiz } from "../model";

// reverse: the card showed the translation first, so the quiz asks for the word itself
export const getWordQuiz = async (token: string | undefined, entryId: string, reverse = false): Promise<IWordQuiz> => {
  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/dictionaries/entries/${entryId}/quiz`, {
    headers: { Authorization: `Bearer ${token}` },
    params: reverse ? { reverse: true } : undefined,
  });

  return res.data;
};
