"use client";

import { FC, ReactNode, useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import { LuBookOpen, LuCircleCheck, LuClock, LuFlame, LuSettings2, LuTrophy, LuUserPlus, LuUsers } from "react-icons/lu";
import { InviteLink, useStudyGroup } from "@/entities/study-group";
import { GroupSettingsModal, LeaveGroupButton } from "@/features/study-group/manage";
import { routes } from "@/shared/config";
import { Button, Skeleton } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { EmptyState, InfoTooltip, Modal } from "@/shared/ui";
import { GroupRanking } from "./group-ranking";
import { StudyStart } from "./study-start";

// The group's one page: who studies, this week's ranking, and in collective mode the group's streak
export const GroupOverview: FC<{ groupId: string }> = ({ groupId }) => {
  const { t, i18n } = useTranslation();
  const { groupData, groupIsPending, groupError } = useStudyGroup(groupId);
  const [inviting, setInviting] = useState(false);
  const [settings, setSettings] = useState(false);

  if (groupIsPending) {
    return (
      <div className="flex w-full max-w-2xl flex-col gap-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  // Not a member (any more), or the group ended: nothing about it is shown
  if (!groupData) {
    const gone = isAxiosError(groupError) && groupError.response?.status === 404;
    return (
      <EmptyState
        icon={<LuUsers />}
        title={t(gone ? "groups.page.goneTitle" : "groups.errors.generic")}
        text={gone ? t("groups.page.goneText") : undefined}
        action={
          <Button asChild variant="outline">
            <Link href={routes.materials}>{t("groups.page.toMaterials")}</Link>
          </Button>
        }
      />
    );
  }

  const materialLink = groupData.myMaterialId ? `${routes.materials}?material=${groupData.myMaterialId}` : routes.materials;
  const alone = groupData.members.length < 2;
  const me = groupData.members.find((x) => x.isYou);
  const collective = groupData.collective;
  const studiedToday = groupData.members.filter((x) => x.studiedToday).length;

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      {/* Centred: what the group is, then its three actions */}
      <header className="flex flex-col items-center gap-3 text-center">
        <Link href={materialLink} className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100">
          <LuBookOpen aria-hidden /> {groupData.materialTitle}
        </Link>
        <h1 className="text-2xl font-semibold break-words text-neutral-900 sm:text-3xl dark:text-neutral-50">{groupData.name}</h1>
        <p className="text-sm text-neutral-500">
          {t("groups.members", { count: groupData.members.length })} · {t(`groups.mode.${groupData.streakMode}.short`)}
          {groupData.nextStreakMode && groupData.nextStreakModeFrom && (
            <InfoTooltip focusable
              label={t("groups.page.modeChanges")}
              text={t("groups.mode.startsOn", {
                date: new Date(`${groupData.nextStreakModeFrom}T00:00:00`).toLocaleDateString(i18n.language, { day: "numeric", month: "long" }),
                mode: t(`groups.mode.${groupData.nextStreakMode}.title`),
              })}
              className="ml-1.5 inline-flex cursor-help align-middle text-amber-600"
            >
              <LuClock aria-hidden className="size-3.5" />
            </InfoTooltip>
          )}
        </p>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={() => setInviting(true)}>
            <LuUserPlus aria-hidden /> {t("groups.invite.button")}
          </Button>
          {groupData.isOwner && (
            <Button variant="ghost" size="sm" aria-label={t("groups.settings.title")} title={t("groups.settings.title")} onClick={() => setSettings(true)}>
              <LuSettings2 aria-hidden />
            </Button>
          )}
          <LeaveGroupButton groupId={groupData.id} isOwner={groupData.isOwner} isFromLibrary={groupData.isFromLibrary} />
        </div>
      </header>

      {/* The one big action: study the group's material now */}
      {groupData.myMaterialId && <StudyStart materialId={groupData.myMaterialId} />}

      {/* Three equal tiles: the streak, today, the user's place */}
      <section className="grid grid-cols-3 gap-3">
        <Tile
          icon={<LuFlame aria-hidden className="text-orange-500" />}
          value={collective ? collective.streak : (me?.streak ?? 0)}
          label={t(collective ? "groups.page.tileGroupStreak" : "groups.page.tileMyStreak")}
        />
        <Tile
          icon={<LuCircleCheck aria-hidden className="text-emerald-600 dark:text-emerald-400" />}
          value={collective ? (collective.expectedToday > 0 ? `${collective.activeToday}/${collective.expectedToday}` : "—") : `${studiedToday}/${groupData.members.length}`}
          label={t("groups.page.tileToday")}
          hint={collective && collective.expectedToday === 0 ? t("groups.page.countsFromTomorrow") : undefined}
        />
        <Tile
          icon={<LuTrophy aria-hidden className="text-amber-500" />}
          value={me ? `${me.rank}/${groupData.members.length}` : "—"}
          label={t("groups.page.tilePlace")}
        />
      </section>

      {alone && (
        <section className="flex flex-col gap-3 rounded-2xl border border-dashed border-neutral-300 p-4 text-center dark:border-neutral-700">
          <p className="text-sm text-neutral-700 dark:text-neutral-300">{t("groups.page.alone")}</p>
          <InviteLink inviteToken={groupData.inviteToken} groupName={groupData.name} />
        </section>
      )}

      <GroupRanking groupId={groupData.id} members={groupData.members} weekStart={groupData.weekStart} />

      <Modal
        open={inviting}
        onClose={() => setInviting(false)}
        size="md"
        icon={<LuUserPlus />}
        title={t("groups.invite.title")}
        description={t("groups.invite.text", { name: groupData.name })}
        footer={
          <Button size="lg" onClick={() => setInviting(false)}>
            {t("common.close")}
          </Button>
        }
      >
        <InviteLink inviteToken={groupData.inviteToken} groupName={groupData.name} />
      </Modal>
      {groupData.isOwner && <GroupSettingsModal groupId={groupData.id} open={settings} onClose={() => setSettings(false)} />}
    </div>
  );
};

const Tile: FC<{ icon: ReactNode; value: ReactNode; label: string; hint?: string }> = ({ icon, value, label, hint }) => {
  const body = (
    <span className="flex flex-col items-center gap-1 rounded-2xl border border-neutral-200 bg-white px-2 py-4 text-center dark:border-neutral-800 dark:bg-neutral-900">
      <span className="text-lg">{icon}</span>
      <span className="text-2xl font-semibold text-neutral-900 tabular-nums dark:text-neutral-50">{value}</span>
      <span className="text-xs text-neutral-500">{label}</span>
    </span>
  );

  return hint ? <InfoTooltip focusable label={hint} text={hint} className="block cursor-help">{body}</InfoTooltip> : body;
};
