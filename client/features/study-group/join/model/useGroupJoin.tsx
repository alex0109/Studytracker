"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { groupErrorCode, joinStudyGroup, studyGroupKeys } from "@/entities/study-group";
import { materialKeys } from "@/entities/material";
import { profileKeys } from "@/entities/profile";
import { reviewKeys } from "@/entities/review";

// Joining opens the material right away: the user came to study it
export const useGroupJoin = (inviteToken: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: (nickname?: string) => joinStudyGroup(token, inviteToken, nickname),
    onSuccess: async (group, nickname) => {
      queryClient.setQueryData(studyGroupKeys.detail(group.id), group);
      queryClient.invalidateQueries({ queryKey: studyGroupKeys.list() });
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      if (nickname) queryClient.invalidateQueries({ queryKey: profileKeys.all });
      // The list must hold the copy before the page opens it
      await queryClient.invalidateQueries({ queryKey: materialKeys.list() });
      router.push(group.myMaterialId ? `/materials?material=${group.myMaterialId}` : "/materials");
    },
    onError: (error) => {
      // Refusals have their own words on the page; anything else is worth a look
      if (!groupErrorCode(error)) logExceptionError(error, { section: "groups/join", userID: user?.id });
    },
  });

  return {
    join: mutation.mutate,
    joinIsPending: mutation.isPending || mutation.isSuccess,
    joinError: mutation.error,
  };
};
