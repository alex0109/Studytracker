"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { getLimitErrorMessage, logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { materialKeys } from "@/entities/material";
import {
  IOnboardingAnswers,
  IOnboardingSetup,
  markOnboarding,
  onboardingKeys,
  saveOnboarding,
  setupOnboarding,
} from "@/entities/onboarding";

// What the server says back, in the user's words: a past exam date or a limit is not a bug
const serverMessage = (error: unknown) => {
  const response = (error as { response?: { status?: number; data?: { detail?: string } } })?.response;
  return response?.status === 400 ? response.data?.detail : undefined;
};

export const useOnboardingActions = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const report = (error: unknown, section: string, fallback: string) => {
    const limit = getLimitErrorMessage(error, t);
    if (limit) {
      toast({ title: `⚠️${limit}`, variant: "error" });
      return;
    }
    if (serverMessage(error)) {
      toast({ title: `⚠️${t("onboarding.errors.checkAnswer")}`, variant: "error" });
      return;
    }
    logExceptionError(error, { section, userID: user?.id });
    toast({ title: `❌${fallback}`, variant: "error" });
  };

  const save = useMutation({
    mutationFn: (body: IOnboardingAnswers) => saveOnboarding(token, body),
    onSuccess: (state) => queryClient.setQueryData(onboardingKeys.state(), state),
    onError: (error) => report(error, "onboarding (save)", t("onboarding.errors.save")),
  });

  const setup = useMutation({
    mutationFn: (body: IOnboardingSetup) => setupOnboarding(token, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: materialKeys.list() });
      queryClient.invalidateQueries({ queryKey: onboardingKeys.state() });
    },
    onError: (error) => report(error, "onboarding (setup)", t("onboarding.errors.setup")),
  });

  const mark = useMutation({
    mutationFn: (what: "complete" | "skip" | "dismiss-card") => markOnboarding(token, what),
    onSuccess: (state) => queryClient.setQueryData(onboardingKeys.state(), state),
    onError: (error) => report(error, "onboarding (mark)", t("onboarding.errors.save")),
  });

  return {
    saveAnswers: save.mutateAsync,
    saveIsPending: save.isPending,
    setupMaterial: setup.mutateAsync,
    setupIsPending: setup.isPending,
    markOnboarding: mark.mutateAsync,
    markIsPending: mark.isPending,
  };
};
