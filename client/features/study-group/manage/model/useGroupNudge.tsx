"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { groupErrorCode, nudgeGroupMember, NudgePhraseEnum, studyGroupKeys } from "@/entities/study-group";

const REFUSALS = ["already_nudged", "already_studied", "nudges_off", "too_many_nudges"] as const;
type NudgeRefusal = (typeof REFUSALS)[number];

const isNudgeRefusal = (code: string | null): code is NudgeRefusal => !!code && (REFUSALS as readonly string[]).includes(code);

export const useGroupNudge = (groupId: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: ({ memberId, phrase }: { memberId: string; phrase: NudgePhraseEnum }) => nudgeGroupMember(token, groupId, memberId, phrase),
    onSuccess: (group) => {
      queryClient.setQueryData(studyGroupKeys.detail(groupId), group);
      toast({ title: `👀${t("groups.nudge.sent")}`, variant: "success" });
    },
    onError: (error) => {
      const code = groupErrorCode(error);
      if (isNudgeRefusal(code)) {
        toast({ title: `⚠️${t(`groups.errors.${code}`)}`, variant: "error" });
        // Whatever changed meanwhile shows on the page
        queryClient.invalidateQueries({ queryKey: studyGroupKeys.detail(groupId) });
        return;
      }
      logExceptionError(error, { section: `groups/${groupId}/nudge`, userID: user?.id });
      toast({ title: `❌${t("groups.errors.generic")}`, variant: "error" });
    },
  });

  return {
    nudge: (memberId: string, phrase: NudgePhraseEnum) => mutation.mutate({ memberId, phrase }),
    nudgeIsPending: mutation.isPending,
  };
};
