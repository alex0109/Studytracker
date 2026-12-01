"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteMaterial, IMaterialResponse, materialKeys } from "@/entities/material";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { reviewKeys } from "@/entities/review";
import { libraryKeys } from "@/entities/library";

export const useMaterialDelete = (id: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const deleteMaterialMutation = useMutation({
    mutationFn: () => deleteMaterial(token, id),
    // The modal goes to the list at once: the material leaves it right away, not after the request
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: materialKeys.list() });
      const previous = queryClient.getQueryData<IMaterialResponse[]>(materialKeys.list());
      queryClient.setQueryData<IMaterialResponse[]>(materialKeys.list(), (list) =>
        list?.filter((material) => material.id !== id),
      );
      return { previous };
    },
    onSuccess: () => {
      // What "Today" waits for changed: its queue, the reminder and the count in the menu
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      // Its content and attempts are gone with it: drop them instead of refetching into a 404
      queryClient.removeQueries({ queryKey: materialKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: materialKeys.list() });
      // The library offers "Start learning" again for what the deleted material came from
      queryClient.invalidateQueries({ queryKey: libraryKeys.all });

      toast({
        title: `✅${t("toasts.materialDeleted")}`,
        variant: "success",
      });
    },
    onError: (error, _, context) => {
      if (context?.previous) queryClient.setQueryData(materialKeys.list(), context.previous);

      logExceptionError(error, {
        section: `materials/${id} (delete)`,
        userID: user?.id,
      });

      toast({
        title: `❌${t("toasts.materialDeleteError")}`,
        variant: "error",
      });
    },
  });

  return {
    deleteMaterial: deleteMaterialMutation.mutate,
  };
};
