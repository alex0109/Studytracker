"use client";

import { isAxiosError } from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { checkWord, IWordCheck, makeWordCheckCard } from "@/entities/flashcard";
import { questionKeys } from "@/entities/question";

// Out of AI units: the session goes on without AI, never with an error in the way
export const isOutOfUnits = (error: unknown) => isAxiosError(error) && error.response?.status === 402;

export const useWordCheck = (sessionId: string) => {
  const { t } = useTranslation();
  const { token, user } = useSession();

  const check = useMutation({
    mutationFn: (body: IWordCheck) => checkWord(token, sessionId, body),
    onError: (error) => {
      if (isOutOfUnits(error)) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      // A slow or garbled answer costs nothing; the same answer can be sent again
      if (status === 503 || status === 422) {
        toast({ title: `⏳${t("flashcards.ai.tryAgain")}`, variant: "error" });
        return;
      }
      // Only ids and the status: never the learner's text
      logExceptionError(error, { section: `dictionaries/flashcards/sessions/${sessionId}/word-checks`, userID: user?.id });
      toast({ title: `❌${t("toasts.answerNotChecked")}`, variant: "error" });
    },
  });

  return { checkWord: check.mutateAsync, checkWordIsPending: check.isPending };
};

export const useWordCheckCard = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const card = useMutation({
    mutationFn: ({ attemptId, index }: { attemptId: string; index: number }) => makeWordCheckCard(token, attemptId, index),
    onSuccess: (made) => {
      queryClient.invalidateQueries({ queryKey: questionKeys.lists() });
      toast({ title: `🎉${made.created ? t("flashcards.ai.cardMade") : t("flashcards.ai.cardExists")}`, variant: "success" });
    },
    onError: (error) => {
      logExceptionError(error, { section: "word-checks (card)", userID: user?.id });
      toast({ title: `❌${t("flashcards.ai.cardError")}`, variant: "error" });
    },
  });

  return { makeCard: card.mutateAsync, makeCardIsPending: card.isPending };
};
