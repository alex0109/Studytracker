"use client";

import { FC } from "react";
import Link from "next/link";
import { LuChevronRight, LuCircleCheck, LuCircleDashed, LuFlame, LuUsers } from "react-icons/lu";
import { IGroupSummary, useStudyGroups } from "@/entities/study-group";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

// "Today" with the people one studies with: shown only to someone in a group
export const YourGroups: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  const { groupsData } = useStudyGroups();

  if (!groupsData || groupsData.length === 0) return null;

  return (
    <section className={cn("flex w-full flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none", className)}>
      <h2 className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-neutral-50">
        <LuUsers aria-hidden className="text-emerald-600 dark:text-emerald-400" /> {t("groups.yours")}
      </h2>
      <ul className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
        {groupsData.map((group) => (
          <li key={group.id}>
            <Link href={`/groups/${group.id}`} className="group flex items-center gap-3 py-2.5 first:pt-0">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium text-neutral-900 group-hover:text-emerald-800 dark:text-neutral-50 dark:group-hover:text-emerald-300">
                  {group.name}
                </span>
                <span className="flex flex-wrap items-center gap-x-3 text-xs text-neutral-500">
                  <Today group={group} />
                  <span className="flex items-center gap-1">
                    <LuFlame aria-hidden className="text-orange-500" />
                    {group.collective
                      ? t("groups.today.groupStreak", { count: group.collective.streak })
                      : t("groups.today.myStreak", { count: group.myStreak })}
                  </span>
                  <span>{t("groups.today.rank", { rank: group.myRank, count: group.memberCount })}</span>
                </span>
              </span>
              <LuChevronRight aria-hidden className="shrink-0 text-neutral-400" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

// In collective mode what counts is everyone; otherwise one's own day
const Today: FC<{ group: IGroupSummary }> = ({ group }) => {
  const { t } = useTranslation();

  if (group.collective && group.collective.expectedToday > 0) {
    const done = group.collective.activeToday >= group.collective.expectedToday;
    return (
      <span className={cn("flex items-center gap-1", done && "text-emerald-700 dark:text-emerald-400")}>
        {done ? <LuCircleCheck aria-hidden /> : <LuCircleDashed aria-hidden />}
        {t("groups.page.studiedOf", { active: group.collective.activeToday, expected: group.collective.expectedToday })}
      </span>
    );
  }

  return (
    <span className={cn("flex items-center gap-1", group.studiedToday && "text-emerald-700 dark:text-emerald-400")}>
      {group.studiedToday ? <LuCircleCheck aria-hidden /> : <LuCircleDashed aria-hidden />}
      {t(group.studiedToday ? "groups.page.studiedToday" : "groups.page.notYetToday")}
    </span>
  );
};
