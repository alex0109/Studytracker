"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { leaveStudyGroup, studyGroupKeys } from "@/entities/study-group";
import { materialKeys } from "@/entities/material";

export const useGroupLeave = (groupId: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: () => leaveStudyGroup(token, groupId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: studyGroupKeys.detail(groupId) });
      queryClient.invalidateQueries({ queryKey: studyGroupKeys.list() });
      // The copy stops following: its banner changes
      queryClient.invalidateQueries({ queryKey: materialKeys.all });
      toast({ title: `✅${t("groups.leave.done")}`, variant: "success" });
    },
    onError: (error) => {
      logExceptionError(error, { section: `groups/${groupId}/leave`, userID: user?.id });
      toast({ title: `❌${t("groups.errors.generic")}`, variant: "error" });
    },
  });

  return {
    leave: (onDone: () => void) => mutation.mutate(undefined, { onSuccess: onDone }),
    leaveIsPending: mutation.isPending,
  };
};
