"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { aiKeys, getAiErrorMessage } from "@/entities/ai";
import { essayKeys, submitEssayReview } from "@/entities/essay";

// Sends the draft for the red-pen review once the last words typed are saved
export const useSubmitReview = (essayId: string, draftId: string, whenSaved: () => Promise<boolean>) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: async () => {
      if (!(await whenSaved())) throw new Error("unsaved");
      return submitEssayReview(token, essayId, draftId);
    },
    onSuccess: ({ review }) => {
      queryClient.setQueryData(essayKeys.review(review.id), review);
      queryClient.invalidateQueries({ queryKey: essayKeys.detail(essayId) });
      queryClient.invalidateQueries({ queryKey: essayKeys.lists() });
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "unsaved") {
        toast({ title: `⚠️${t("essays.review.notSaved")}`, variant: "error" });
        return;
      }
      // Quota, too short, no language: say why, it is not a bug to report
      const aiMessage = getAiErrorMessage(error, t);
      if (aiMessage !== null) {
        if (aiMessage) toast({ title: `⚠️${aiMessage}`, variant: "error" });
        return;
      }

      logExceptionError(error, { section: "essays/:id/drafts/:draftId/review", userID: user?.id });
      toast({ title: `❌${t("essays.review.submitError")}`, variant: "error" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: aiKeys.usage() });
    },
  });

  return { submitReview: mutation.mutateAsync, submitReviewIsPending: mutation.isPending };
};
