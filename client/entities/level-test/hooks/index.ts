"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { deleteMyLanguageLevel, getLevelTestLanguages, getMyLanguageLevels } from "../api";
import { levelTestKeys } from "../lib";
import { ILanguageLevel, ILevelTestLanguage } from "../model";

export const useLevelTestLanguages = () => {
  const languages = useQuery<ILevelTestLanguage[], Error>({
    queryKey: levelTestKeys.languages(),
    queryFn: getLevelTestLanguages,
    // The banks change only with a release
    staleTime: 60 * 60_000,
  });

  useEffect(() => {
    if (languages.error) logExceptionError(languages.error, { section: "level-test (languages)" });
  }, [languages.error]);

  return {
    levelTestLanguages: languages.data,
    levelTestLanguagesIsPending: languages.isPending,
    levelTestLanguagesError: languages.error,
  };
};

export const useMyLanguageLevels = () => {
  const { token, user } = useSession();

  const levels = useQuery<ILanguageLevel[], Error>({
    queryKey: [...levelTestKeys.myLevels(), user?.id],
    queryFn: () => getMyLanguageLevels(token),
    enabled: !!token,
  });

  useEffect(() => {
    if (levels.error) logExceptionError(levels.error, { section: "level-test (my levels)", userID: user?.id });
  }, [levels.error, user?.id]);

  return {
    myLanguageLevels: levels.data,
    myLanguageLevelsIsPending: levels.isPending && !!token,
    myLanguageLevelsError: levels.error,
  };
};

export const useDeleteLanguageLevel = () => {
  const { token, user } = useSession();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (language: string) => deleteMyLanguageLevel(token, language),
    onSuccess: (_, language) =>
      queryClient.setQueryData<ILanguageLevel[]>([...levelTestKeys.myLevels(), user?.id], (levels) =>
        levels?.filter((level) => level.language !== language),
      ),
    onError: (error) => logExceptionError(error, { section: "level-test (delete level)", userID: user?.id }),
  });

  return {
    deleteLanguageLevel: mutation.mutateAsync,
    deleteLanguageLevelIsPending: mutation.isPending,
  };
};
