"use client";

import { FC, useState } from "react";
import { LuLogOut } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { ConfirmModal } from "@/shared/ui";
import { useGroupLeave } from "../model/useGroupLeave";

interface LeaveGroupButtonProps {
  groupId: string;
  isOwner: boolean;
  isFromLibrary: boolean;
}

// What leaving does depends on who leaves: the confirmation says it plainly
export const LeaveGroupButton: FC<LeaveGroupButtonProps> = ({ groupId, isOwner, isFromLibrary }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { leave, leaveIsPending } = useGroupLeave(groupId);

  const text = isOwner
    ? isFromLibrary ? "groups.leave.ownerLibrary" : "groups.leave.ownerOwn"
    : isFromLibrary ? "groups.leave.memberLibrary" : "groups.leave.memberOwn";

  return (
    <>
      <Button variant="ghost" size="sm" aria-label={t("groups.leave.button")} title={t("groups.leave.button")} onClick={() => setOpen(true)}>
        <LuLogOut aria-hidden />
      </Button>
      <ConfirmModal
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => leave(() => setOpen(false))}
        pending={leaveIsPending}
        tone="danger"
        icon={<LuLogOut />}
        title={t("groups.leave.title")}
        description={t(text)}
        confirmText={t("groups.leave.button")}
      />
    </>
  );
};
