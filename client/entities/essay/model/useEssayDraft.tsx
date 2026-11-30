"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { essayKeys } from "../lib/essay-query-keys";
import { getEssayDraft } from "../api/getEssayDraft";
import { IEssayDraftWithReview } from "./essay.type";

// A draft and its review, for comparing drafts; submitted drafts never change, so it is kept a long time
export const useEssayDraft = (essayId: string, draftId: string | undefined) => {
  const { token } = useSession();

  const draft = useQuery<IEssayDraftWithReview>({
    queryKey: essayKeys.draft(draftId ?? ""),
    queryFn: () => getEssayDraft(token, essayId, draftId!),
    enabled: !!token && !!draftId,
    staleTime: 30 * 60 * 1000,
  });

  return { draftData: draft.data, draftIsPending: draft.isPending && !!draftId };
};
