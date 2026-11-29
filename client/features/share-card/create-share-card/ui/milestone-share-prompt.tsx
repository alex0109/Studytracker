"use client";

import { FC, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/shared/i18n";
import { toast } from "@/shared/radix-ui";
import { materialHistoryKeys, milestoneLabel, useMaterialMilestones, type IMilestone } from "@/entities/material-history";
import { CreateShareCardModal } from "./create-share-card-modal";

// Asking evaluates the material on the server, so it is held back to once in this long
const MIN_GAP_MS = 20_000;
const SEEN_KEY = "st-milestones-offered";

const seen = (): Set<string> => {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
};

const markSeen = (id: string) => {
  const ids = seen();
  ids.add(id);
  sessionStorage.setItem(SEEN_KEY, JSON.stringify([...ids]));
};

// After something is saved on the open material (an answer, a review, a word), asks whether a milestone
// was just reached and offers to share it: a small toast that never stands in the way. Old milestones
// rebuilt from history are never offered
export const MilestoneSharePrompt: FC<{ materialId: string }> = ({ materialId }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  // Milestones awarded from the moment the material was opened; older ones were offered before or are history
  const [since] = useState(() => new Date().toISOString());
  const [asked, setAsked] = useState(false);
  const [sharing, setSharing] = useState<IMilestone | null>(null);
  const { materialMilestonesData } = useMaterialMilestones(materialId, since, asked);

  // Any successful change may have reached one: ask again, but not more often than MIN_GAP_MS
  useEffect(() => {
    let last = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const ask = () => {
      last = Date.now();
      setAsked(true);
      void queryClient.invalidateQueries({ queryKey: materialHistoryKeys.milestones(materialId) });
      void queryClient.invalidateQueries({ queryKey: materialHistoryKeys.history(materialId) });
    };

    const unsubscribe = queryClient.getMutationCache().subscribe((event) => {
      if (event.type !== "updated" || event.mutation.state.status !== "success") return;
      clearTimeout(timer);
      timer = setTimeout(ask, Math.max(1_500, MIN_GAP_MS - (Date.now() - last)));
    });

    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [queryClient, materialId]);

  useEffect(() => {
    const offered = seen();
    for (const milestone of materialMilestonesData?.milestones ?? []) {
      if (milestone.isBackfilled || offered.has(milestone.id)) continue;
      markSeen(milestone.id);
      toast({
        title: t("shareCards.toast.title", { milestone: milestoneLabel(t, milestone) }),
        variant: "success",
        durationMs: 9_000,
        action: { label: t("shareCards.toast.share"), onClick: () => setSharing(milestone) },
      });
    }
  }, [materialMilestonesData, t]);

  return sharing ? (
    <CreateShareCardModal open onClose={() => setSharing(null)} materialId={materialId} milestone={sharing} />
  ) : null;
};
