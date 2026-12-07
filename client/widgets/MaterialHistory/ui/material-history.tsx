"use client";

import { FC } from "react";
import { LuSprout } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { Skeleton } from "@/shared/radix-ui";
import { EmptyState, LaurelWreath } from "@/shared/ui";
import { useFeatures, useMaterialHistory } from "@/entities/material-history";
import { ShareProgressButton } from "@/features/share-card/create-share-card";
import { HistoryHeader } from "./history-header";
import { MasteryCurve } from "./mastery-curve";
import { ActivityHeatmap } from "./activity-heatmap";
import { MilestoneTimeline } from "./milestone-timeline";
import { HardestWords } from "./hardest-words";
import { EssayEvolution } from "./essay-evolution";

// The History tab of a material: what was done on it, how it grew, and the wreath it earned
export const MaterialHistory: FC<{ materialId: string }> = ({ materialId }) => {
  const { t, i18n } = useTranslation();
  const { materialHistoryData: history, materialHistoryIsPending, materialHistoryError } = useMaterialHistory(materialId);
  const features = useFeatures();

  if (materialHistoryIsPending) return <Skeleton className="h-[420px] w-full rounded-2xl" />;
  if (materialHistoryError || !history)
    return <p className="p-5 text-sm text-neutral-500 dark:text-neutral-400">{t("errors.generic")}</p>;

  // A new material: something kind to start with instead of empty charts
  if (history.days.length === 0 && history.timeline.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8">
        <LaurelWreath leaves={0} max={history.wreath.maxLeaves} label={t("materialHistory.wreath.label", { count: 0 })} className="size-32" />
        <EmptyState
          icon={<LuSprout aria-hidden />}
          title={t("materialHistory.empty.title")}
          text={t("materialHistory.empty.text")}
          className="my-2"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4 py-2 sm:p-5">
      {history.isPartial && history.recordedSince && (
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          {t("materialHistory.partial", {
            date: new Date(history.recordedSince).toLocaleDateString(i18n.language, {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
          })}
        </p>
      )}
      {features.shareCards && <ShareProgressButton materialId={materialId} className="self-end" />}
      <HistoryHeader history={history} />
      {/* minmax(0, 1fr) columns: the half-year heatmap and the chart scroll and shrink inside their
          cards instead of widening the column past a phone's screen */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MasteryCurve days={history.days} />
        <ActivityHeatmap days={history.days} today={history.today} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MilestoneTimeline milestones={history.timeline} />
        <HardestWords words={history.hardestWords} />
      </div>
      <EssayEvolution first={history.essays.first} latest={history.essays.latest} />
    </div>
  );
};
