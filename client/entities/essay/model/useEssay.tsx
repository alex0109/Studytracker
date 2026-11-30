"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { essayKeys } from "../lib/essay-query-keys";
import { getEssay } from "../api/getEssay";
import { IEssay } from "./essay.type";

export const useEssay = (essayId: string) => {
  const { token, user } = useSession();

  const essay = useQuery<IEssay>({
    queryKey: essayKeys.detail(essayId),
    queryFn: () => getEssay(token, essayId),
    enabled: !!token,
    // The editor keeps its own copy of the text; a refetch must not reset what is being typed
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (essay.error) logExceptionError(essay.error, { section: "essays/:id", userID: user?.id });
  }, [essay.error, user?.id]);

  return {
    essayData: essay.data,
    essayIsPending: essay.isPending,
    essayError: essay.error,
  };
};
