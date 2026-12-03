"use client";

import { useMutation } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { IFlashcardTyping, overrideFlashcardReview, typeFlashcard } from "@/entities/flashcard";

// The typed word is checked on the server, which records the review with its verdict
export const useFlashcardTyping = (sessionId: string) => {
  const { t } = useTranslation();
  const { token, user } = useSession();

  const typing = useMutation({
    mutationFn: (body: IFlashcardTyping) => typeFlashcard(token, sessionId, body),
    // The review id is the client's, so a retry is the same answer
    retry: 2,
    onError: (error) => {
      logExceptionError(error, { section: `dictionaries/flashcards/sessions/${sessionId}/typing`, userID: user?.id });
      toast({ title: `❌${t("toasts.answerNotChecked")}`, variant: "error" });
    },
  });

  const takeBack = useMutation({
    mutationFn: (reviewId: string) => overrideFlashcardReview(token, sessionId, reviewId),
    retry: 2,
    onError: (error, reviewId) => {
      logExceptionError(error, {
        section: `dictionaries/flashcards/sessions/${sessionId}/reviews/${reviewId}/override`,
        userID: user?.id,
      });
      toast({ title: `❌${t("toasts.answerNotSaved")}`, variant: "error" });
    },
  });

  return { typeAnswer: typing.mutateAsync, takeBackAnswer: takeBack.mutateAsync };
};
