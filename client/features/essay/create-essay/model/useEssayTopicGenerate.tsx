"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { aiKeys, getAiErrorMessage } from "@/entities/ai";
import { generateEssayTopic, IEssayTopicGenerate } from "@/entities/essay";

export const useEssayTopicGenerate = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: (body: IEssayTopicGenerate) => generateEssayTopic(token, body),
    onError: (error) => {
      // Quota or AI down: say why, it is not a bug to report
      const aiMessage = getAiErrorMessage(error, t);
      if (aiMessage !== null) {
        if (aiMessage) toast({ title: `⚠️${aiMessage}`, variant: "error" });
        return;
      }

      logExceptionError(error, { section: "ai/essay-topics", userID: user?.id });
      toast({ title: `❌${t("essays.toasts.topicError")}`, variant: "error" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: aiKeys.usage() });
    },
  });

  return {
    generateTopic: mutation.mutate,
    generatedTopic: mutation.data,
    resetTopic: mutation.reset,
    generateTopicIsPending: mutation.isPending,
  };
};
