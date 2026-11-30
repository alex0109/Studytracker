"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { essayKeys } from "../lib/essay-query-keys";
import { getEssayStats } from "../api/audioAndStats";
import { IEssayStats } from "./essay.type";

export const useEssayStats = (language?: string, enabled = true) => {
  const { token } = useSession();

  const stats = useQuery<IEssayStats>({
    queryKey: essayKeys.stats(language),
    queryFn: () => getEssayStats(token, language),
    enabled: !!token && enabled,
  });

  return { statsData: stats.data, statsIsPending: stats.isPending && enabled };
};
