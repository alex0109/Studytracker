"use client";

import { FC, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LuTrash2 } from "react-icons/lu";
import { Button, toast } from "@/shared/radix-ui";
import { ConfirmModal } from "@/shared/ui";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { deleteEssay, essayKeys } from "@/entities/essay";

// Deletes the essay with every draft and review, after asking
export const DeleteEssayButton: FC<{ essayId: string; className?: string }> = ({ essayId, className }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { token, user } = useSession();
  const [open, setOpen] = useState(false);

  const mutation = useMutation({
    mutationFn: () => deleteEssay(token, essayId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: essayKeys.detail(essayId) });
      queryClient.invalidateQueries({ queryKey: essayKeys.lists() });
      toast({ title: t("essays.toasts.deleted"), variant: "success" });
      router.push("/essays");
    },
    onError: (error) => {
      logExceptionError(error, { section: "essays/:id (delete)", userID: user?.id });
      toast({ title: `❌${t("essays.toasts.deleteError")}`, variant: "error" });
    },
  });

  return (
    <>
      <Button variant="outline" size="sm" className={className} onClick={() => setOpen(true)}>
        <LuTrash2 aria-hidden /> {t("common.delete")}
      </Button>
      <ConfirmModal
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => mutation.mutate()}
        pending={mutation.isPending}
        title={t("essays.delete.title")}
        description={t("essays.delete.text")}
        confirmText={t("common.delete")}
      />
    </>
  );
};
