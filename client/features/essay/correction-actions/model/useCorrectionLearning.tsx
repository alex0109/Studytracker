"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useSession } from "@/shared/context";
import { getLimitErrorMessage, logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { addCorrectionWord, essayKeys, ICorrectionWordAdd, makeCorrectionCard, makeRecurringCards } from "@/entities/essay";
import { dictionaryKeys } from "@/entities/dictionary";
import { materialKeys } from "@/entities/material";

// What a new word or card changes elsewhere: the essay's corrections, the dictionaries, the material list
const useRefresh = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: essayKeys.all });
    queryClient.invalidateQueries({ queryKey: dictionaryKeys.all });
    queryClient.invalidateQueries({ queryKey: materialKeys.list() });
  };
};

const useOnError = (section: string) => {
  const { t } = useTranslation();
  const { user } = useSession();
  return (error: unknown) => {
    const limit = getLimitErrorMessage(error, t);
    if (limit) {
      toast({ title: `⚠️${limit}`, variant: "error" });
      return;
    }
    if (isAxiosError(error) && error.response?.status === 409) {
      toast({ title: t("essays.learn.alreadyInDictionary"), variant: "error" });
      return;
    }
    logExceptionError(error, { section, userID: user?.id });
    toast({ title: `❌${t("essays.learn.error")}`, variant: "error" });
  };
};

export const useAddCorrectionWord = (correctionId: string) => {
  const { t } = useTranslation();
  const { token } = useSession();
  const refresh = useRefresh();
  const onError = useOnError("essays/corrections/:id/dictionary");

  return useMutation({
    mutationFn: (body: ICorrectionWordAdd) => addCorrectionWord(token, correctionId, body),
    onSuccess: (word) => {
      refresh();
      toast({ title: `📘${t("essays.learn.wordAdded", { material: word.materialTitle })}`, variant: "success" });
    },
    onError,
  });
};

export const useMakeCorrectionCard = (correctionId: string) => {
  const { t } = useTranslation();
  const { token } = useSession();
  const refresh = useRefresh();
  const onError = useOnError("essays/corrections/:id/flashcard");

  return useMutation({
    mutationFn: () => makeCorrectionCard(token, correctionId),
    onSuccess: (card) => {
      refresh();
      toast({
        title: card.created ? `🃏${t("essays.learn.cardAdded", { material: card.materialTitle })}` : t("essays.learn.cardExists"),
        variant: "success",
      });
    },
    onError,
  });
};

export const useMakeRecurringCards = () => {
  const { t } = useTranslation();
  const { token } = useSession();
  const refresh = useRefresh();
  const onError = useOnError("essays/mistakes/flashcards");

  return useMutation({
    mutationFn: ({ language, ruleCode }: { language: string; ruleCode: string }) => makeRecurringCards(token, language, ruleCode),
    onSuccess: (result) => {
      refresh();
      toast({
        title: result.created > 0 ? `🃏${t("essays.learn.cardsAdded", { count: result.created })}` : t("essays.learn.cardsExist"),
        variant: "success",
      });
    },
    onError,
  });
};
