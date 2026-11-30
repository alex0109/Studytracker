"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { essayKeys } from "../lib/essay-query-keys";
import { getEssays } from "../api/getEssays";
import { IEssayFilters, IEssayListItem } from "./essay.type";

export const useEssays = (filters: IEssayFilters, enabled = true) => {
  const { token, user } = useSession();

  const essays = useQuery<IEssayListItem[]>({
    queryKey: essayKeys.list(filters),
    queryFn: () => getEssays(token, filters),
    enabled: !!token && enabled,
  });

  useEffect(() => {
    if (essays.error) logExceptionError(essays.error, { section: "essays/ (list)", userID: user?.id });
  }, [essays.error, user?.id]);

  return {
    essaysData: essays.data,
    essaysIsPending: essays.isPending,
    essaysError: essays.error,
  };
};
