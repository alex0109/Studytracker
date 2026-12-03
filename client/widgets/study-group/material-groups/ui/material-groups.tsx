"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { LuSettings2, LuUserPlus, LuUsers } from "react-icons/lu";
import { InviteLink, IGroupSummary, useStudyGroup, useStudyGroups } from "@/entities/study-group";
import { CreateGroupModal, GroupSettingsModal, LeaveGroupButton } from "@/features/study-group/manage";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { Modal } from "@/shared/ui";

interface MaterialGroupsProps {
  materialId: string;
  title: string;
  // A copy of someone's group material: a group is made from the original, not from it
  isFromGroup?: boolean;
}

// One quiet row under the material: study it together, or the groups it is studied in
export const MaterialGroups: FC<MaterialGroupsProps> = ({ materialId, title, isFromGroup }) => {
  const { t } = useTranslation();
  const { groupsData } = useStudyGroups();
  const [creating, setCreating] = useState(false);
  const [inviting, setInviting] = useState<IGroupSummary | null>(null);
  const [settings, setSettings] = useState<string | null>(null);

  const groups = (groupsData ?? []).filter((group) => group.myMaterialId === materialId);

  if (!groupsData || (groups.length === 0 && isFromGroup)) return null;

  return (
    <section aria-label={t("groups.title")} className="flex flex-col gap-2 rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
      {groups.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <LuUsers aria-hidden />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">{t("groups.together")}</span>
              <span className="text-xs text-neutral-500">{t("groups.togetherText")}</span>
            </span>
          </span>
          <Button size="sm" variant="outline" onClick={() => setCreating(true)}>
            <LuUserPlus aria-hidden /> {t("groups.create.button")}
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
          {groups.map((group) => (
            <li key={group.id} className="flex items-center justify-between gap-2 py-1.5 first:pt-0 last:pb-0">
              <span className="flex min-w-0 items-center gap-2.5">
                <LuUsers aria-hidden className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="flex min-w-0 flex-col">
                  <Link
                    href={`/groups/${group.id}`}
                    className="truncate text-sm font-medium text-neutral-800 underline-offset-4 hover:underline dark:text-neutral-100"
                  >
                    {group.name}
                  </Link>
                  <span className="text-xs text-neutral-500">
                    {t("groups.members", { count: group.memberCount })} · {t(`groups.mode.${group.streakMode}.short`)}
                  </span>
                </span>
              </span>
              <span className="flex shrink-0 items-center">
                <Button variant="ghost" size="sm" onClick={() => setInviting(group)}>
                  <LuUserPlus aria-hidden /> <span className="hidden sm:inline">{t("groups.invite.button")}</span>
                </Button>
                {group.isOwner && (
                  <Button variant="ghost" size="sm" aria-label={t("groups.settings.title")} title={t("groups.settings.title")} onClick={() => setSettings(group.id)}>
                    <LuSettings2 aria-hidden />
                  </Button>
                )}
                <LeaveGroupButton groupId={group.id} isOwner={group.isOwner} isFromLibrary={group.isFromLibrary} />
              </span>
            </li>
          ))}
        </ul>
      )}

      <CreateGroupModal materialId={materialId} materialTitle={title} open={creating} onClose={() => setCreating(false)} />
      {inviting && <InviteModal group={inviting} onClose={() => setInviting(null)} />}
      {settings && <GroupSettingsModal groupId={settings} open onClose={() => setSettings(null)} />}
    </section>
  );
};

// The link of a group, loaded when asked for: the list doesn't carry it
const InviteModal: FC<{ group: IGroupSummary; onClose: () => void }> = ({ group, onClose }) => {
  const { t } = useTranslation();
  const { groupData } = useStudyGroup(group.id);

  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      icon={<LuUserPlus />}
      title={t("groups.invite.title")}
      description={t("groups.invite.text", { name: group.name })}
      footer={
        <Button size="lg" onClick={onClose}>
          {t("common.close")}
        </Button>
      }
    >
      {groupData ? <InviteLink inviteToken={groupData.inviteToken} groupName={group.name} /> : <div className="h-24" />}
    </Modal>
  );
};
