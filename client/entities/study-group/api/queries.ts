"use client";

import { useEffect } from "react";
import { isAxiosError } from "axios";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { getStudyGroup, getStudyGroups, previewGroupInvite } from "./requests";
import { studyGroupKeys } from "../lib";
import { IGroupInvite, IGroupSummary, IStudyGroup } from "../model";

export const useStudyGroups = () => {
  const { token, user } = useSession();

  const groups = useQuery<IGroupSummary[], Error>({
    queryKey: studyGroupKeys.list(),
    queryFn: () => getStudyGroups(token),
    enabled: !!token,
  });

  useEffect(() => {
    if (groups.error) logExceptionError(groups.error, { section: "groups", userID: user?.id });
  }, [groups.error, user?.id]);

  return {
    groupsData: groups.data,
    groupsIsPending: groups.isPending,
  };
};

export const useStudyGroup = (groupId: string | null) => {
  const { token, user } = useSession();

  const group = useQuery<IStudyGroup, Error>({
    queryKey: studyGroupKeys.detail(groupId ?? ""),
    queryFn: () => getStudyGroup(token, groupId!),
    enabled: !!token && !!groupId,
    // Not a member, or the group ended: asking again won't change it
    retry: (count, error) => !(isAxiosError(error) && error.response?.status === 404) && count < 2,
  });

  useEffect(() => {
    const expected = isAxiosError(group.error) && group.error.response?.status === 404;
    if (group.error && !expected) logExceptionError(group.error, { section: `groups/${groupId}`, userID: user?.id });
  }, [group.error, groupId, user?.id]);

  return {
    groupData: group.data,
    groupIsPending: group.isPending && group.fetchStatus !== "idle",
    groupError: group.error,
  };
};

// An unknown or replaced link answers 404: that is "the link doesn't work", not an error
export const useGroupInvitePreview = (inviteToken: string) => {
  const invite = useQuery<IGroupInvite | null, Error>({
    queryKey: studyGroupKeys.invite(inviteToken),
    queryFn: async () => {
      try {
        return await previewGroupInvite(inviteToken);
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
      }
    },
    retry: false,
  });

  useEffect(() => {
    if (invite.error) logExceptionError(invite.error, { section: "groups/invite" });
  }, [invite.error]);

  return {
    inviteData: invite.data,
    inviteIsPending: invite.isPending,
    inviteError: invite.error,
  };
};
