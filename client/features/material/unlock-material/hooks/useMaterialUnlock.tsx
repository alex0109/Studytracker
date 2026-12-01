"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { IMaterialResponse, materialKeys, unlockMaterial } from "@/entities/material";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";

export const useMaterialUnlock = (id: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: () => unlockMaterial(token, id),
    onSuccess: (material) => {
      // Every part of the material becomes editable at once, before the refetch
      queryClient.setQueryData<IMaterialResponse[]>(materialKeys.list(), (list) =>
        list?.map((item) => (item.id === id ? { ...item, isLocked: false } : item)),
      );
      queryClient.setQueryData<IMaterialResponse>(materialKeys.detail(id), (current) =>
        current ? { ...current, isLocked: false } : material,
      );
      queryClient.invalidateQueries({ queryKey: materialKeys.all });
      toast({ title: `✅${t("library.copy.unlocked")}`, variant: "success" });
    },
    onError: (error) => {
      logExceptionError(error, { section: `materials/${id} (unlock)`, userID: user?.id });
      toast({ title: `❌${t("library.copy.unlockError")}`, variant: "error" });
    },
  });

  return { unlockMaterial: mutation.mutate, unlockMaterialIsPending: mutation.isPending };
};
