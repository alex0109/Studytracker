"use client";

import { isAxiosError } from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import {
  checkSentenceDrill,
  getSentenceTask,
  ISentenceDrillCheck,
  makeSentenceDrillCard,
  SentenceTaskType,
} from "@/entities/sentence-drill";
import { questionKeys } from "@/entities/question";

// Out of AI units: told plainly, never as an error in the way
export const isOutOfUnits = (error: unknown) => isAxiosError(error) && error.response?.status === 402;

interface TaskArgs {
  type: SentenceTaskType;
  language?: string | null;
  ruleCode?: string | null;
}

// Issues a task with no AI; the component asks for a new one on "next" and when the type changes
export const useSentenceTask = () => {
  const { token, user } = useSession();

  const task = useMutation({
    mutationFn: ({ type, language, ruleCode }: TaskArgs) => getSentenceTask(token, { type, language, ruleCode }),
    onError: (error) => {
      logExceptionError(error, { section: "sentence-drills/tasks", userID: user?.id });
    },
  });

  return { nextTask: task.mutateAsync, taskIsPending: task.isPending };
};

export const useSentenceDrillCheck = () => {
  const { t } = useTranslation();
  const { token, user } = useSession();

  const check = useMutation({
    mutationFn: (body: ISentenceDrillCheck) => checkSentenceDrill(token, body),
    onError: (error) => {
      if (isOutOfUnits(error)) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      // A slow or garbled answer costs nothing; the same answer can be sent again
      if (status === 503 || status === 422) {
        toast({ title: `⏳${t("flashcards.ai.tryAgain")}`, variant: "error" });
        return;
      }
      // Only ids and the status: never the learner's text
      logExceptionError(error, { section: "sentence-drills/checks", userID: user?.id });
      toast({ title: `❌${t("toasts.answerNotChecked")}`, variant: "error" });
    },
  });

  return { checkDrill: check.mutateAsync, checkDrillIsPending: check.isPending };
};

export const useSentenceDrillCard = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const card = useMutation({
    mutationFn: ({ attemptId, index }: { attemptId: string; index: number }) => makeSentenceDrillCard(token, attemptId, index),
    onSuccess: (made) => {
      queryClient.invalidateQueries({ queryKey: questionKeys.lists() });
      toast({ title: `🎉${made.created ? t("flashcards.ai.cardMade") : t("flashcards.ai.cardExists")}`, variant: "success" });
    },
    onError: (error) => {
      logExceptionError(error, { section: "sentence-drills (card)", userID: user?.id });
      toast({ title: `❌${t("flashcards.ai.cardError")}`, variant: "error" });
    },
  });

  return { makeCard: card.mutateAsync, makeCardIsPending: card.isPending };
};
