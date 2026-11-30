"use client";

import { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LuFilePlus2 } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { createEssayDraft, essayKeys } from "@/entities/essay";

// A submitted draft never changes: writing on starts a new one with the same text
export const NewDraftButton: FC<{ essayId: string; className?: string }> = ({ essayId, className }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: () => createEssayDraft(token, essayId),
    onSuccess: (essay) => {
      queryClient.setQueryData(essayKeys.detail(essayId), essay);
      queryClient.invalidateQueries({ queryKey: essayKeys.lists() });
    },
    onError: (error) => {
      logExceptionError(error, { section: "essays/:id/drafts (create)", userID: user?.id });
      toast({ title: `❌${t("essays.toasts.draftError")}`, variant: "error" });
    },
  });

  return (
    <Button size="lg" className={className} onClick={() => mutation.mutate()} disabled={mutation.isPending}>
      {mutation.isPending ? <Spinner /> : <LuFilePlus2 aria-hidden />} {t("essays.editor.newDraft")}
    </Button>
  );
};
