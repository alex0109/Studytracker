"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { materialHistoryKeys } from "../lib/material-history-query-keys";
import { getFeatures } from "../api";
import { IFeatures } from "../model";

const OFF: IFeatures = { materialHistory: false, shareCards: false, essays: false };

// Features behind a flag; off until the server says otherwise, and off if it can't be asked
export const useFeatures = (): IFeatures => {
  const { token } = useSession();

  const features = useQuery<IFeatures>({
    queryKey: materialHistoryKeys.features(),
    queryFn: () => getFeatures(token),
    enabled: !!token,
    staleTime: 10 * 60 * 1000,
  });

  return features.data ?? OFF;
};
