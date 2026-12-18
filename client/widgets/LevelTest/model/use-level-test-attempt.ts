"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { isAxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import {
  answerLevelTest,
  claimLevelTest,
  clearStoredLevelTest,
  getLevelTest,
  ILevelTestState,
  ILevelWritingResult,
  IStoredLevelTest,
  levelTestKeys,
  parseStoredLevelTest,
  startLevelTest,
  storedLevelTestSnapshot,
  subscribeStoredLevelTest,
  writeStoredLevelTest,
} from "@/entities/level-test";

// Who opens it is part of the key: a guest's attempt read with its token, the same one once claimed
const attemptKey = (stored: IStoredLevelTest, userId: string | undefined) =>
  [...levelTestKeys.all, "attempt", stored.attemptId, stored.token ? "token" : "own", userId ?? "guest"] as const;

const statusOf = (error: unknown) => (isAxiosError(error) ? error.response?.status : undefined);

// The test this browser is on: started, resumed after a reload, and claimed once the guest signs in
export const useLevelTestAttempt = () => {
  const { token, user } = useSession();
  const queryClient = useQueryClient();
  const raw = useSyncExternalStore(subscribeStoredLevelTest, storedLevelTestSnapshot, () => undefined);
  // undefined until the browser is read: the server knows nothing of this browser's test
  const stored = useMemo(() => (raw === undefined ? undefined : parseStoredLevelTest(raw)), [raw]);

  const attempt = useQuery<ILevelTestState, Error>({
    queryKey: stored ? attemptKey(stored, user?.id) : [...levelTestKeys.all, "attempt", "none"],
    enabled: !!stored,
    retry: false,
    // Only answers change it, and they bring the new state themselves
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const current = stored!;
      if (token && current.token) {
        // A test taken as a guest becomes the user's once they sign in
        const state = await claimLevelTest(token, current.attemptId, current.token);
        const own = { attemptId: current.attemptId, language: current.language };
        queryClient.setQueryData(attemptKey(own, user?.id), state);
        writeStoredLevelTest(own);
        void queryClient.invalidateQueries({ queryKey: levelTestKeys.myLevels() });
        return state;
      }
      return getLevelTest(token, current.attemptId, current.token);
    },
  });

  useEffect(() => {
    if (!attempt.error) return;
    // Cleaned up after a week, claimed by another account, or not this account's: start over
    if (statusOf(attempt.error) === 404) clearStoredLevelTest();
    else logExceptionError(attempt.error, { section: "level-test (attempt)", userID: user?.id });
  }, [attempt.error, user?.id]);

  const start = useMutation({
    mutationFn: (language: string) => startLevelTest(token, language),
    onSuccess: (state) => {
      const next = { attemptId: state.attemptId, language: state.language, token: state.token ?? null };
      queryClient.setQueryData(attemptKey(next, user?.id), state);
      writeStoredLevelTest(next);
    },
    onError: (error) => logExceptionError(error, { section: "level-test (start)", userID: user?.id }),
  });

  const answer = useMutation({
    mutationFn: ({ itemId, choice }: { itemId: string; choice: number }) =>
      answerLevelTest(token, stored!.attemptId, itemId, choice, stored!.token),
    onSuccess: (state) => {
      if (stored) queryClient.setQueryData(attemptKey(stored, user?.id), state);
      if (state.finished && user) void queryClient.invalidateQueries({ queryKey: levelTestKeys.myLevels() });
    },
    onError: (error) => {
      // Answered in another tab meanwhile: show where the test is now
      if (statusOf(error) === 409) void attempt.refetch();
      else logExceptionError(error, { section: "level-test (answer)", userID: user?.id });
    },
  });

  const setWriting = (writing: ILevelWritingResult) => {
    if (!stored) return;
    queryClient.setQueryData<ILevelTestState>(attemptKey(stored, user?.id), (state) =>
      state?.result ? { ...state, result: { ...state.result, writing } } : state,
    );
    void queryClient.invalidateQueries({ queryKey: levelTestKeys.myLevels() });
  };

  return {
    stored,
    state: attempt.data,
    attemptIsPending: !!stored && attempt.isPending,
    attemptError: attempt.error && statusOf(attempt.error) !== 404 ? attempt.error : null,
    retryAttempt: () => attempt.refetch(),
    start: start.mutate,
    startIsPending: start.isPending,
    startError: start.error,
    answer: answer.mutate,
    answerIsPending: answer.isPending,
    answerError: answer.error && statusOf(answer.error) !== 409 ? answer.error : null,
    restart: () => {
      start.reset();
      answer.reset();
      clearStoredLevelTest();
    },
    setWriting,
  };
};
