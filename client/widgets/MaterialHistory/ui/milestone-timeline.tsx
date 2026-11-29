"use client";

import { FC } from "react";
import { LuSparkles } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import type { IMilestone } from "@/entities/material-history";
import { milestoneLabel } from "@/entities/material-history";
import { Section } from "./section";

// Every step reached, newest first; each one is a leaf of the wreath
export const MilestoneTimeline: FC<{ milestones: IMilestone[] }> = ({ milestones }) => {
  const { t, i18n } = useTranslation();

  return (
    <Section title={t("materialHistory.timeline.title")}>
      {milestones.length === 0 ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("materialHistory.timeline.empty")}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {milestones.map((milestone) => (
            <li key={milestone.id} className="flex items-start gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
                <LuSparkles className="size-3.5" aria-hidden />
              </span>
              <div className="flex flex-col">
                <span className="text-sm text-neutral-900 dark:text-neutral-50">{milestoneLabel(t, milestone)}</span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {new Date(milestone.achievedAt).toLocaleDateString(i18n.language, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
};
