"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { dictionaryKeys, setDictionaryLanguage } from "@/entities/dictionary";

export const useDictionaryLanguage = (dictionaryId: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: (language: string | null) => setDictionaryLanguage(token, dictionaryId, language),
    onSuccess: (dictionary) => {
      queryClient.setQueryData(dictionaryKeys.detail(dictionaryId), dictionary);
      queryClient.invalidateQueries({ queryKey: dictionaryKeys.lists() });
    },
    onError: (error) => {
      logExceptionError(error, { section: `dictionaries/${dictionaryId} (language)`, userID: user?.id });
      toast({ title: `❌${t("toasts.dictionaryUpdateError")}`, variant: "error" });
    },
  });

  return {
    setLanguage: mutation.mutate,
    setLanguageIsPending: mutation.isPending,
  };
};
