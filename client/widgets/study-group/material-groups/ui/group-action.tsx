"use client";

import { FC, useState } from "react";
import { LuUsers } from "react-icons/lu";
import { useStudyGroups } from "@/entities/study-group";
import { Button } from "@/shared/radix-ui";
import { Modal } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { MaterialGroups } from "./material-groups";

interface GroupActionProps {
  materialId: string;
  title: string;
  // A copy of someone's group material: a group is made from the original, not from it
  isFromGroup?: boolean;
}

// One icon in the action row: "study together". Opens a window to start a group or manage the
// ones this material is studied in. Hidden for a group copy with no groups, where it would do nothing
export const GroupAction: FC<GroupActionProps> = ({ materialId, title, isFromGroup }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { groupsData } = useStudyGroups();

  const groups = (groupsData ?? []).filter((group) => group.myMaterialId === materialId);
  if (isFromGroup && groups.length === 0) return null;

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
        aria-label={t("groups.together")}
        title={t("groups.together")}
        className="relative text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
      >
        <LuUsers aria-hidden className="size-5" />
        {groups.length > 0 && (
          <span aria-hidden className="absolute right-1 top-1 size-2 rounded-full bg-emerald-500" />
        )}
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="md"
        tone="success"
        icon={<LuUsers />}
        title={t("groups.together")}
        description={t("groups.togetherText")}
      >
        <div className="py-1">
          <MaterialGroups materialId={materialId} title={title} isFromGroup={isFromGroup} />
        </div>
      </Modal>
    </>
  );
};
