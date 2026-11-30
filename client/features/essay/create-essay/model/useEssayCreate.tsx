"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { getLimitErrorMessage, logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { createEssay, essayKeys, IEssayCreate } from "@/entities/essay";

export const useEssayCreate = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: (body: IEssayCreate) => createEssay(token, body),
    onSuccess: (essay) => {
      queryClient.setQueryData(essayKeys.detail(essay.id), essay);
      queryClient.invalidateQueries({ queryKey: essayKeys.lists() });
    },
    onError: (error) => {
      const limitMessage = getLimitErrorMessage(error, t);
      if (limitMessage) {
        toast({ title: `⚠️${limitMessage}`, variant: "error" });
        return;
      }

      logExceptionError(error, { section: "essays/ (create)", userID: user?.id });
      toast({ title: `❌${t("essays.toasts.createError")}`, variant: "error" });
    },
  });

  return {
    createEssay: mutation.mutate,
    createEssayIsPending: mutation.isPending,
  };
};
