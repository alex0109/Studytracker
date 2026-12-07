import { FC } from "react";
import type { TFunction } from "i18next";
import { LuCheck, LuFlame } from "react-icons/lu";
import { cn } from "@/shared/lib";

// Day 7 of the example: three friends have studied, you haven't, and one of them nudges you.
// Nicknames, as members pick their own in the app
const MEMBERS = [
  { name: "noor", studied: true },
  { name: "kim", studied: true },
  { name: "sasha", studied: true },
  { name: "mira", studied: false, you: true },
];
const GROUP_STREAK = 6;

export const GroupNudge: FC<{ t: TFunction }> = ({ t }) => {
  const studied = MEMBERS.filter((member) => member.studied).length;
  const group = t("landing.days.d7.group");

  return (
    <figure className="flex w-full max-w-md flex-col gap-4">
      <figcaption className="sr-only">
        {`${group}. noor: ${t("groups.nudge.phrases.FiveMinutes")} ${GROUP_STREAK} · ${t("groups.page.tileGroupStreak")}, ${studied}/${MEMBERS.length} ${t("groups.page.tileToday")}.`}
      </figcaption>

      {/* The nudge as it arrives */}
      <div aria-hidden className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-sm font-semibold text-white uppercase dark:bg-neutral-100 dark:text-neutral-900">
          n
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-sm text-neutral-500 dark:text-neutral-400">
            <span className="font-medium text-neutral-900 dark:text-neutral-100">noor</span> · {group}
          </span>
          <span className="w-fit rounded-2xl rounded-tl-md bg-orange-100 px-4 py-2.5 text-orange-950 dark:bg-orange-950 dark:text-orange-100">
            {t("groups.nudge.phrases.FiveMinutes")}
          </span>
        </div>
      </div>

      <div
        aria-hidden
        className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="font-semibold text-neutral-900 dark:text-neutral-50">{group}</span>
          <span className="flex items-center gap-1.5 text-sm font-medium text-orange-700 dark:text-orange-400">
            <LuFlame className="size-4" />
            <span className="tabular-nums">{GROUP_STREAK}</span> {t("groups.page.tileGroupStreak")}
          </span>
        </div>

        <ul className="flex gap-3">
          {MEMBERS.map((member) => (
            <li key={member.name} className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "relative flex size-11 items-center justify-center rounded-full text-sm font-semibold uppercase",
                  member.studied
                    ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                    : "border-2 border-dashed border-orange-400 text-orange-600 dark:text-orange-400",
                )}
              >
                {member.name[0]}
                {member.studied && (
                  <span className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-neutral-900">
                    <LuCheck className="size-2.5" strokeWidth={4} />
                  </span>
                )}
              </span>
              <span className="text-xs text-neutral-500">{member.you ? t("groups.you") : member.name}</span>
            </li>
          ))}
        </ul>

        <span className="text-sm text-neutral-600 dark:text-neutral-400">
          <span className="font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
            {studied}/{MEMBERS.length}
          </span>{" "}
          {t("groups.page.tileToday")} · {t("groups.you")}: {t("groups.page.notYetToday")}
        </span>
      </div>
    </figure>
  );
};
