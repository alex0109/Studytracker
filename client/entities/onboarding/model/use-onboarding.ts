"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { getOnboarding, getOnboardingRecommendations } from "../api";
import { onboardingKeys } from "../lib";
import { IOnboardingRecommendations, IOnboardingState } from "./onboarding.type";

export const useOnboarding = () => {
  const { token, user } = useSession();

  const state = useQuery<IOnboardingState, Error>({
    queryKey: onboardingKeys.state(),
    queryFn: () => getOnboarding(token),
    enabled: !!token,
  });

  useEffect(() => {
    if (state.error) logExceptionError(state.error, { section: "onboarding", userID: user?.id });
  }, [state.error, user?.id]);

  return { onboardingData: state.data, onboardingIsPending: state.isPending };
};

// Read when the step shows: the answers before it decide what fits
export const useOnboardingRecommendations = (enabled: boolean) => {
  const { token } = useSession();

  const recommendations = useQuery<IOnboardingRecommendations, Error>({
    queryKey: onboardingKeys.recommendations(),
    queryFn: () => getOnboardingRecommendations(token),
    enabled: enabled && !!token,
    staleTime: 0,
  });

  return {
    recommendationsData: recommendations.data,
    recommendationsIsPending: recommendations.isPending,
    recommendationsError: recommendations.error,
  };
};
