"use client";

import { FC } from "react";
import { LuCircleCheck, LuCircleDashed, LuCrown, LuFlame } from "react-icons/lu";
import { IGroupMember } from "@/entities/study-group";
import { NudgeButton } from "@/features/study-group/manage";
import { useTranslation } from "@/shared/i18n";
import { InfoTooltip } from "@/shared/ui";
import { cn } from "@/shared/lib";

const PLACE_TONES = [
  "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  "bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200",
  "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
];

// One row per member: place, name with today's mark, then streak and points on the right.
// The finer details (days this week, one's own accuracy, progress in numbers) wait in hints
export const GroupRanking: FC<{ groupId: string; members: IGroupMember[]; weekStart: string }> = ({ groupId, members, weekStart }) => {
  const { t, i18n } = useTranslation();
  const monday = new Date(`${weekStart}T00:00:00`).toLocaleDateString(i18n.language, { day: "numeric", month: "long" });

  return (
    <section className="flex flex-col gap-1 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none">
      <header className="mb-1 flex items-center justify-between">
        <h2 className="font-semibold text-neutral-900 dark:text-neutral-50">{t("groups.page.week")}</h2>
        <InfoTooltip
          label={t("groups.page.howPoints")}
          text={
            <span className="flex flex-col gap-1">
              <span>{t("groups.page.weekSince", { date: monday })}</span>
              <span>{t("groups.page.pointsRule")}</span>
            </span>
          }
        />
      </header>

      <ol className="flex flex-col">
        {members.map((member) => {
          const name = member.nickname ?? t("groups.memberFallback");
          const details = [
            t("groups.page.weekDays", { count: member.weekDays }),
            member.accuracy !== null ? t("groups.page.accuracy", { value: Math.round(member.accuracy) }) : null,
          ].filter((x): x is string => !!x);

          return (
            <li
              key={member.id}
              className={cn(
                "grid grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-xl px-2 py-2.5",
                member.isYou && "bg-emerald-50/70 dark:bg-emerald-950/30",
              )}
            >
              <span
                aria-label={t("groups.page.place", { rank: member.rank })}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums",
                  PLACE_TONES[member.rank - 1] ?? "text-neutral-500",
                )}
              >
                {member.rank}
              </span>

              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="flex min-w-0 items-center gap-1.5">
                  <InfoTooltip focusable
                    label={t(member.studiedToday ? "groups.page.studiedToday" : "groups.page.notYetToday")}
                    text={t(member.studiedToday ? "groups.page.studiedToday" : "groups.page.notYetToday")}
                    className={cn("shrink-0", member.studiedToday ? "text-emerald-600 dark:text-emerald-400" : "text-neutral-300 dark:text-neutral-600")}
                  >
                    {member.studiedToday ? <LuCircleCheck aria-hidden /> : <LuCircleDashed aria-hidden />}
                  </InfoTooltip>
                  <span className="truncate font-medium text-neutral-900 dark:text-neutral-50">{name}</span>
                  {member.isOwner && (
                    <InfoTooltip focusable label={t("groups.owner")} text={t("groups.owner")} className="shrink-0 text-amber-500">
                      <LuCrown aria-hidden className="size-3.5" />
                    </InfoTooltip>
                  )}
                  {member.isYou && <span className="shrink-0 text-xs text-neutral-500">{t("groups.you")}</span>}
                </span>
                {member.progress !== null && (
                  <InfoTooltip focusable
                    label={t("groups.page.progress", { value: Math.round(member.progress) })}
                    text={t("groups.page.progress", { value: Math.round(member.progress) })}
                    className="block h-1 w-full max-w-48 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"
                  >
                    <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, member.progress)}%` }} />
                  </InfoTooltip>
                )}
              </span>

              <span className="flex items-center gap-3">
                {member.canNudge && <NudgeButton groupId={groupId} memberId={member.id} nickname={name} />}
                <InfoTooltip focusable
                  label={member.streak > 0 ? t("groups.page.streak", { count: member.streak }) : t("groups.page.noStreak")}
                  text={member.streak > 0 ? t("groups.page.streak", { count: member.streak }) : t("groups.page.noStreak")}
                  className={cn("flex w-9 items-center justify-end gap-0.5 text-sm tabular-nums", member.streak > 0 ? "text-orange-600 dark:text-orange-400" : "text-neutral-400")}
                >
                  <LuFlame aria-hidden className="size-3.5" />
                  {member.streak}
                </InfoTooltip>
                <InfoTooltip focusable
                  label={details.join(", ")}
                  text={<span className="flex flex-col whitespace-nowrap">{details.map((line) => <span key={line}>{line}</span>)}</span>}
                  className="w-16 text-right"
                >
                  <span className="text-base font-semibold text-neutral-900 tabular-nums dark:text-neutral-50">{member.weekPoints}</span>
                  <span className="ml-1 text-xs text-neutral-500">{t("groups.page.pointsShort")}</span>
                </InfoTooltip>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
