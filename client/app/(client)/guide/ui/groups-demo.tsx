"use client";

import { FC } from "react";
import { LuCheck, LuFlame } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { DemoPanel } from "../../(home)/ui/Features/demos/demo-card";

const MEMBERS = [
  { name: "Olena", points: 112, streak: 12, today: true },
  { name: "Andrii", points: 96, streak: 5, today: true },
  { name: "Ira", points: 71, streak: 0, today: false },
];

// A group at a glance: the shared streak and this week's ranking
export const GroupsDemo: FC = () => {
  const { t } = useTranslation();

  return (
    <DemoPanel className="flex flex-col gap-3">
      <div className="flex items-center justify-between rounded-xl bg-orange-50 px-3 py-2 text-sm text-orange-900 dark:bg-orange-950/40 dark:text-orange-200">
        <span className="flex items-center gap-1.5 font-medium">
          <LuFlame aria-hidden className="text-orange-500" /> {t("guide.demo.groups.streak", { count: 9 })}
        </span>
        <span>{t("guide.demo.groups.today", { done: 2, total: 3 })}</span>
      </div>
      <ol className="flex flex-col gap-1.5">
        {MEMBERS.map((member, index) => (
          <li key={member.name} className="flex items-center gap-3 rounded-xl bg-neutral-50 px-3 py-2 text-sm dark:bg-neutral-900">
            <span className="w-4 font-semibold text-neutral-400">{index + 1}</span>
            <span className="flex-1 font-medium">{member.name}</span>
            <span className={cn("flex items-center gap-1", member.today ? "text-emerald-600" : "text-neutral-400")}>
              {member.today && <LuCheck aria-hidden />}
              {member.streak > 0 && <LuFlame aria-hidden className="text-orange-500" />}
              {member.streak}
            </span>
            <span className="w-16 text-right tabular-nums text-neutral-600 dark:text-neutral-300">
              {t("guide.demo.groups.points", { count: member.points })}
            </span>
          </li>
        ))}
      </ol>
    </DemoPanel>
  );
};
