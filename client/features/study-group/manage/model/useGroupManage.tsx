"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import {
  deleteStudyGroup,
  groupErrorCode,
  IGroupUpdate,
  IStudyGroup,
  regenerateGroupInvite,
  removeGroupMember,
  restoreGroupMember,
  studyGroupKeys,
  updateStudyGroup,
} from "@/entities/study-group";
import { materialKeys } from "@/entities/material";

// The owner's settings: every change answers with the group as it is now
export const useGroupManage = (groupId: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const onGroup = (group: IStudyGroup) => {
    queryClient.setQueryData(studyGroupKeys.detail(groupId), group);
    queryClient.invalidateQueries({ queryKey: studyGroupKeys.list() });
  };

  const onError = (error: unknown) => {
    const code = groupErrorCode(error);
    if (code === "too_big_for_collective") {
      toast({ title: `⚠️${t("groups.errors.too_big_for_collective")}`, variant: "error" });
      return;
    }
    logExceptionError(error, { section: `groups/${groupId}/settings`, userID: user?.id });
    toast({ title: `❌${t("groups.errors.generic")}`, variant: "error" });
  };

  const update = useMutation({
    mutationFn: (body: IGroupUpdate) => updateStudyGroup(token, groupId, body),
    onSuccess: (group) => {
      onGroup(group);
      toast({ title: `✅${t("groups.settings.saved")}`, variant: "success" });
    },
    onError,
  });

  const regenerate = useMutation({
    mutationFn: () => regenerateGroupInvite(token, groupId),
    onSuccess: (group) => {
      onGroup(group);
      toast({ title: `✅${t("groups.settings.newLinkDone")}`, variant: "success" });
    },
    onError,
  });

  const remove = useMutation({ mutationFn: (memberId: string) => removeGroupMember(token, groupId, memberId), onSuccess: onGroup, onError });
  const restore = useMutation({ mutationFn: (memberId: string) => restoreGroupMember(token, groupId, memberId), onSuccess: onGroup, onError });

  const destroy = useMutation({
    mutationFn: () => deleteStudyGroup(token, groupId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: studyGroupKeys.detail(groupId) });
      queryClient.invalidateQueries({ queryKey: studyGroupKeys.list() });
      // Members' copies stop following: the banner on them changes
      queryClient.invalidateQueries({ queryKey: materialKeys.all });
      toast({ title: `✅${t("groups.settings.deleted")}`, variant: "success" });
    },
    onError,
  });

  return {
    updateGroup: update.mutate,
    updateIsPending: update.isPending,
    regenerateInvite: () => regenerate.mutate(),
    regenerateIsPending: regenerate.isPending,
    removeMember: remove.mutate,
    restoreMember: restore.mutate,
    membersArePending: remove.isPending || restore.isPending,
    deleteGroup: (onDone: () => void) => destroy.mutate(undefined, { onSuccess: onDone }),
    deleteIsPending: destroy.isPending,
  };
};
