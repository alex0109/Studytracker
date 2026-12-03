"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { createStudyGroup, groupErrorCode, IGroupCreate, studyGroupKeys } from "@/entities/study-group";
import { profileKeys } from "@/entities/profile";

export const useGroupCreate = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: (body: IGroupCreate) => createStudyGroup(token, body),
    onSuccess: (group, body) => {
      queryClient.setQueryData(studyGroupKeys.detail(group.id), group);
      queryClient.invalidateQueries({ queryKey: studyGroupKeys.list() });
      if (body.nickname) queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
    onError: (error) => {
      const code = groupErrorCode(error);
      if (code === "too_many_groups" || code === "not_own_material") {
        toast({ title: `⚠️${t(`groups.errors.${code}`)}`, variant: "error" });
        return;
      }
      // A nickname the rules refuse is shown next to its field
      if (code !== "nickname_required") logExceptionError(error, { section: "groups/create", userID: user?.id });
    },
  });

  return {
    createGroup: mutation.mutate,
    createdGroup: mutation.data,
    createGroupIsPending: mutation.isPending,
    createGroupError: mutation.error,
    resetCreate: mutation.reset,
  };
};
