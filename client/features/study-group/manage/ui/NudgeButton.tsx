"use client";

import { FC } from "react";
import { LuHand } from "react-icons/lu";
import { NudgePhraseEnum } from "@/entities/study-group";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { useGroupNudge } from "../model/useGroupNudge";

interface NudgeButtonProps {
  groupId: string;
  memberId: string;
  nickname: string;
}

// Three fixed phrases to someone who hasn't studied yet today; never free text
export const NudgeButton: FC<NudgeButtonProps> = ({ groupId, memberId, nickname }) => {
  const { t } = useTranslation();
  const { nudge, nudgeIsPending } = useGroupNudge(groupId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={nudgeIsPending}
        aria-label={t("groups.nudge.label", { name: nickname })}
        title={t("groups.nudge.label", { name: nickname })}
        className="flex size-8 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-50 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
      >
        <LuHand aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        {Object.values(NudgePhraseEnum).map((phrase) => (
          <DropdownMenuItem key={phrase} onSelect={() => nudge(memberId, phrase)}>
            {t(`groups.nudge.phrases.${phrase}`)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
