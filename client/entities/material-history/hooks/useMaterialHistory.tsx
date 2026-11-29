"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { materialHistoryKeys } from "../lib/material-history-query-keys";
import { getMaterialHistory } from "../api";
import { IMaterialHistory } from "../model";

export const useMaterialHistory = (materialId: string) => {
  const { token, user } = useSession();

  const history = useQuery<IMaterialHistory>({
    queryKey: materialHistoryKeys.history(materialId),
    queryFn: () => getMaterialHistory(token, materialId),
    enabled: !!token,
  });

  useEffect(() => {
    if (history.error) {
      logExceptionError(history.error, { section: "material/history", userID: user?.id });
    }
  }, [history.error, user?.id]);

  return {
    materialHistoryData: history.data,
    materialHistoryIsPending: history.isPending,
    materialHistoryError: history.error,
  };
};
