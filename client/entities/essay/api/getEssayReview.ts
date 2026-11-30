import axios from "axios";
import { IEssayReviewResult } from "../model";

export const getEssayReview = async (token: string | undefined, essayId: string, reviewId: string): Promise<IEssayReviewResult> => {
  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}/reviews/${reviewId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};
