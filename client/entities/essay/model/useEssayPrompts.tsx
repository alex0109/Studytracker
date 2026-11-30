"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { essayPromptKeys } from "../lib/essay-prompt-query-keys";
import { getEssayPrompts } from "../api/getEssayPrompts";
import { IEssayPrompt } from "./essay-prompt.type";

export const useEssayPrompts = (language: string | undefined, level?: string) => {
  const { token, user } = useSession();

  const prompts = useQuery<IEssayPrompt[]>({
    queryKey: essayPromptKeys.list(language ?? "", level),
    queryFn: () => getEssayPrompts(token, language!, level),
    enabled: !!token && !!language,
    staleTime: 10 * 60 * 1000,
  });

  useEffect(() => {
    if (prompts.error) logExceptionError(prompts.error, { section: "essay-prompts/", userID: user?.id });
  }, [prompts.error, user?.id]);

  return {
    essayPromptsData: prompts.data,
    essayPromptsIsPending: prompts.isPending && !!language,
  };
};
