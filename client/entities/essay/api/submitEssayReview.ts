import axios from "axios";
import { IEssayReviewResult } from "../model";

// Sends the draft for the red-pen review. isNew: a review was started (and paid) now; otherwise the existing one
// of this draft, or of an earlier draft with the same text, came back free
export const submitEssayReview = async (
  token: string | undefined,
  essayId: string,
  draftId: string,
): Promise<{ review: IEssayReviewResult; isNew: boolean }> => {
  const res = await axios.post<IEssayReviewResult>(
    `${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}/drafts/${draftId}/review`,
    null,
    { headers: { Authorization: `Bearer ${token}` } },
  );

  return { review: res.data, isNew: res.status === 202 };
};
