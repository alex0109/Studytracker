"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { essayKeys } from "../lib/essay-query-keys";
import { getRecurringMistakes } from "../api/correctionLearning";
import { IRecurringMistake } from "./essay.type";

// Rules the user keeps breaking; for one essay language, or for all
export const useRecurringMistakes = (language?: string, enabled = true) => {
  const { token } = useSession();

  const mistakes = useQuery<IRecurringMistake[]>({
    queryKey: essayKeys.mistakes(language),
    queryFn: () => getRecurringMistakes(token, language),
    enabled: !!token && enabled,
    staleTime: 5 * 60 * 1000,
  });

  return { recurringData: mistakes.data };
};
