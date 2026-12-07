"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { useHydrated } from "@/shared/lib/use-hydrated";
import { getProfile } from "../api";
import { profileKeys } from "../lib";
import { IProfile } from "../model";

export const useProfile = () => {
  const { token, user } = useSession();
  const hydrated = useHydrated();

  const profile = useQuery<IProfile, Error>({
    queryKey: profileKeys.all,
    queryFn: () => getProfile(token),
    enabled: !!token,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (profile.error) {
      logExceptionError(profile.error, { section: "profile", userID: user?.id });
    }
  }, [profile.error, user?.id]);

  // The navigation loads it before the page hydrates: until then, what the server drew
  return {
    profileData: hydrated ? profile.data : undefined,
    profileIsPending: !hydrated || profile.isPending,
    profileError: hydrated ? profile.error : null,
  };
};
