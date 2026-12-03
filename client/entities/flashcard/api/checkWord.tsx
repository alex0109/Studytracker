import axios from "axios";
import { IWordCheck, IWordCheckCard, IWordCheckResult } from "../model";

// AI checks a sentence with the word or a definition of it, and the result goes into the word's schedule
export const checkWord = async (token: string | undefined, sessionId: string, body: IWordCheck): Promise<IWordCheckResult> => {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_API_HTTP}/dictionaries/flashcards/sessions/${sessionId}/word-checks`,
    body,
    { headers: { Authorization: `Bearer ${token}` } },
  );

  return res.data;
};

// A correction as a card in the word's material; asking twice gives the same card
export const makeWordCheckCard = async (token: string | undefined, attemptId: string, index: number): Promise<IWordCheckCard> => {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_API_HTTP}/dictionaries/flashcards/word-checks/${attemptId}/corrections/${index}/card`,
    null,
    { headers: { Authorization: `Bearer ${token}` } },
  );

  return res.data;
};
