"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { getLimitErrorMessage, logExceptionError, trackEvent } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { generateMaterial, IMaterialGenerate, materialKeys } from "@/entities/material";
import { aiKeys, getAiErrorMessage } from "@/entities/ai";

export const useMaterialGenerate = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: (body: IMaterialGenerate) => generateMaterial(token, body),
    onSuccess: (result, body) => {
      // A round of questions made nothing yet
      if (!result.material) return;

      trackEvent("generate_material", { asked: body.answers.length > 0 });
      // What it holds, e.g. "3 notes, 12 questions"; no words for a topic that isn't a language
      const parts = [
        ["notes", result.notesCreated],
        ["questions", result.questionsCreated],
        ["words", result.wordsCreated],
      ] as const;
      toast({
        title: `🎉${t("materials.generate.done")}`,
        description: parts
          .filter(([, count]) => count > 0)
          .map(([key, count]) => t(`materials.generate.${key}`, { count }))
          .join(", "),
        variant: "success",
        durationMs: 6000,
      });
    },
    onError: (error) => {
      // The materials limit of the plan: the same 409 as creating one by hand
      const limitMessage = getLimitErrorMessage(error, t);
      if (limitMessage) {
        queryClient.invalidateQueries({ queryKey: materialKeys.list() });
        toast({ title: `⚠️${limitMessage}`, variant: "error" });
        return;
      }

      // Quota, credits, AI down, an unclear request: tell why, this is not a bug to report
      const aiMessage = getAiErrorMessage(error, t);
      if (aiMessage !== null) {
        if (aiMessage) toast({ title: `⚠️${aiMessage}`, variant: "error" });
        return;
      }

      logExceptionError(error, { section: "ai/materials/generate", userID: user?.id });
      toast({ title: `❌${t("materials.generate.error")}`, variant: "error" });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: aiKeys.usage() }),
  });

  return {
    generateMaterial: mutation.mutateAsync,
    // Once the loader is done, not on success: on a page with no materials yet the new one replaces
    // the empty state, and this window inside it, before the material could be opened
    showNewMaterial: () => queryClient.invalidateQueries({ queryKey: materialKeys.list() }),
  };
};
