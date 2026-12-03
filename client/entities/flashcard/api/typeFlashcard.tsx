import axios from "axios";
import { IFlashcardTyping, IFlashcardTypingResult } from "../model";

// The server checks the typed word and records the review with it
export const typeFlashcard = async (
  token: string | undefined,
  sessionId: string,
  body: IFlashcardTyping,
): Promise<IFlashcardTypingResult> => {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_API_HTTP}/dictionaries/flashcards/sessions/${sessionId}/typing`,
    body,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  return res.data;
};
