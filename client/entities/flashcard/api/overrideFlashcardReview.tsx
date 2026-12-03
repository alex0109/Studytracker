import axios from "axios";
import { IFlashcardReviewResponse } from "../model";

// "I was right": a wrong typed answer counts as known. Safe to retry, it is taken back once
export const overrideFlashcardReview = async (
  token: string | undefined,
  sessionId: string,
  reviewId: string,
): Promise<IFlashcardReviewResponse> => {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_API_HTTP}/dictionaries/flashcards/sessions/${sessionId}/reviews/${reviewId}/override`,
    null,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  return res.data;
};
