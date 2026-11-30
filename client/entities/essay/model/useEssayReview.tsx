"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { essayKeys } from "../lib/essay-query-keys";
import { getEssayReview } from "../api/getEssayReview";
import { IEssayReviewResult } from "./essay.type";

const POLL_MS = 2000;

// A review being written is asked about every two seconds until it is done
export const useEssayReview = (essayId: string, reviewId: string | undefined) => {
  const { token } = useSession();

  const review = useQuery<IEssayReviewResult>({
    queryKey: essayKeys.review(reviewId ?? ""),
    queryFn: () => getEssayReview(token, essayId, reviewId!),
    enabled: !!token && !!reviewId,
    refetchInterval: (query) => (query.state.data?.status === "Pending" || !query.state.data ? POLL_MS : false),
  });

  return { reviewData: review.data, reviewError: review.error };
};
