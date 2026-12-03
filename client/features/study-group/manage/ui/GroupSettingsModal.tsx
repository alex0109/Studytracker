"use client";

import { FC, useState } from "react";
import { LuSettings2, LuUserMinus, LuUserPlus } from "react-icons/lu";
import { InviteLink, IGroupMember, StreakModeChoice, useStudyGroup } from "@/entities/study-group";
import { Button, Skeleton } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { ConfirmModal, Modal, Spinner } from "@/shared/ui";
import { useGroupManage } from "../model/useGroupManage";

interface GroupSettingsModalProps {
  groupId: string;
  open: boolean;
  onClose: () => void;
}

const sectionTitle = "text-sm font-medium text-neutral-800 dark:text-neutral-100";

// The owner's few settings, each with one line on what it does
export const GroupSettingsModal: FC<GroupSettingsModalProps> = ({ groupId, open, onClose }) => {
  const { t, i18n } = useTranslation();
  const { groupData } = useStudyGroup(open ? groupId : null);
  const manage = useGroupManage(groupId);
  const [name, setName] = useState<string | null>(null);
  const [removing, setRemoving] = useState<IGroupMember | null>(null);
  const [deleting, setDeleting] = useState(false);

  const shownName = name ?? groupData?.name ?? "";
  const mode = groupData?.nextStreakMode ?? groupData?.streakMode;
  const from = groupData?.nextStreakModeFrom
    ? new Date(`${groupData.nextStreakModeFrom}T00:00:00`).toLocaleDateString(i18n.language, { day: "numeric", month: "long" })
    : null;

  return (
    <>
      <Modal
        open={open && !removing && !deleting}
        onClose={onClose}
        size="md"
        icon={<LuSettings2 />}
        title={t("groups.settings.title")}
        footer={
          <Button size="lg" onClick={onClose}>
            {t("common.close")}
          </Button>
        }
      >
        {!groupData ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-1.5">
              <label htmlFor="group-name" className={sectionTitle}>{t("groups.create.name")}</label>
              <div className="flex gap-2">
                <input
                  id="group-name"
                  value={shownName}
                  maxLength={40}
                  onChange={(event) => setName(event.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-400 dark:border-neutral-700 dark:bg-neutral-900"
                />
                <Button
                  variant="outline"
                  disabled={manage.updateIsPending || name === null || name.trim() === groupData.name}
                  onClick={() => manage.updateGroup({ name: shownName }, { onSuccess: () => setName(null) })}
                >
                  {t("common.save")}
                </Button>
              </div>
            </section>

            <section className="flex flex-col gap-1.5">
              <span className={sectionTitle}>{t("groups.mode.label")}</span>
              <StreakModeChoice
                value={mode!}
                disabled={manage.updateIsPending}
                onChange={(next) => next !== mode && manage.updateGroup({ streakMode: next })}
              />
              <span className="text-xs text-neutral-500">
                {from && groupData.nextStreakMode
                  ? t("groups.mode.startsOn", { date: from, mode: t(`groups.mode.${groupData.nextStreakMode}.title`) })
                  : t("groups.mode.nextDay")}
              </span>
            </section>

            <section className="flex flex-col gap-2">
              <span className={sectionTitle}>{t("groups.invite.title")}</span>
              <InviteLink inviteToken={groupData.inviteToken} groupName={groupData.name} />
              <Button variant="ghost" size="sm" className="self-start" disabled={manage.regenerateIsPending} onClick={manage.regenerateInvite}>
                {manage.regenerateIsPending && <Spinner />}
                {t("groups.settings.newLink")}
              </Button>
              <span className="text-xs text-neutral-500">{t("groups.settings.newLinkText")}</span>
            </section>

            <section className="flex flex-col gap-2">
              <span className={sectionTitle}>{t("groups.members", { count: groupData.members.length })}</span>
              <ul className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
                {groupData.members.map((member) => (
                  <li key={member.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0 truncate text-sm text-neutral-800 dark:text-neutral-100">
                      {member.nickname ?? t("groups.memberFallback")}
                      {member.isOwner && <span className="ml-2 text-xs text-neutral-500">{t("groups.owner")}</span>}
                      {member.isYou && !member.isOwner && <span className="ml-2 text-xs text-neutral-500">{t("groups.you")}</span>}
                    </span>
                    {!member.isOwner && (
                      <Button variant="ghost" size="sm" disabled={manage.membersArePending} onClick={() => setRemoving(member)}>
                        <LuUserMinus aria-hidden /> {t("groups.settings.remove")}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
              {groupData.removed.length > 0 && (
                <>
                  <span className="mt-2 text-xs font-medium tracking-wide text-neutral-500 uppercase">{t("groups.settings.removedTitle")}</span>
                  <ul className="flex flex-col">
                    {groupData.removed.map((member) => (
                      <li key={member.id} className="flex items-center justify-between gap-3 py-1.5">
                        <span className="min-w-0 truncate text-sm text-neutral-500">{member.nickname ?? t("groups.memberFallback")}</span>
                        <Button variant="ghost" size="sm" disabled={manage.membersArePending} onClick={() => manage.restoreMember(member.id)}>
                          <LuUserPlus aria-hidden /> {t("groups.settings.restore")}
                        </Button>
                      </li>
                    ))}
                  </ul>
                  <span className="text-xs text-neutral-500">{t("groups.settings.restoreText")}</span>
                </>
              )}
            </section>

            <button
              type="button"
              onClick={() => setDeleting(true)}
              className="self-start text-sm font-medium text-red-600 hover:underline dark:text-red-400"
            >
              {t("groups.settings.delete")}
            </button>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && manage.removeMember(removing.id, { onSuccess: () => setRemoving(null) })}
        pending={manage.membersArePending}
        tone="danger"
        title={t("groups.settings.removeTitle", { name: removing?.nickname ?? t("groups.memberFallback") })}
        description={t("groups.settings.removeText")}
        confirmText={t("groups.settings.remove")}
      />
      <ConfirmModal
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() => manage.deleteGroup(() => { setDeleting(false); onClose(); })}
        pending={manage.deleteIsPending}
        tone="danger"
        title={t("groups.settings.deleteTitle")}
        description={t("groups.settings.deleteText")}
        confirmText={t("groups.settings.delete")}
      />
    </>
  );
};
