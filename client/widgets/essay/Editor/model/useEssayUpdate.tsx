"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { essayKeys, IEssay, IEssayUpdate, updateEssay } from "@/entities/essay";

export const useEssayUpdate = (essayId: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: (body: IEssayUpdate) => updateEssay(token, essayId, body),
    onSuccess: (essay) => {
      // The draft text in the cache stays the editor's: only the essay's own fields come from the answer
      queryClient.setQueryData<IEssay>(essayKeys.detail(essayId), (old) => (old ? { ...essay, draft: old.draft } : essay));
      queryClient.invalidateQueries({ queryKey: essayKeys.lists() });
    },
    onError: (error) => {
      logExceptionError(error, { section: "essays/:id (update)", userID: user?.id });
      toast({ title: `❌${t("essays.toasts.updateError")}`, variant: "error" });
    },
  });

  return {
    updateEssay: mutation.mutate,
    updateEssayIsPending: mutation.isPending,
    updateEssayIsError: mutation.isError,
  };
};
