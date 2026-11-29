"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { materialHistoryKeys } from "../lib/material-history-query-keys";
import { getMaterialMilestones } from "../api";
import { IMaterialMilestones } from "../model";

// Milestones awarded since the moment; asking evaluates the material, so it is the call to make after a session
export const useMaterialMilestones = (materialId: string, since?: string, enabled = true) => {
  const { token, user } = useSession();

  const milestones = useQuery<IMaterialMilestones>({
    queryKey: [...materialHistoryKeys.milestones(materialId), since ?? null],
    queryFn: () => getMaterialMilestones(token, materialId, since),
    enabled: !!token && enabled,
  });

  useEffect(() => {
    if (milestones.error) {
      logExceptionError(milestones.error, { section: "material/milestones", userID: user?.id });
    }
  }, [milestones.error, user?.id]);

  return {
    materialMilestonesData: milestones.data,
    materialMilestonesIsPending: milestones.isPending,
  };
};
