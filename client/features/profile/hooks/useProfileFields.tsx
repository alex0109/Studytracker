"use client";

import { useState } from "react";
import { SaveStatus } from "@/shared/ui";
import { IProfileUpdate, useProfile } from "@/entities/profile";
import { useProfileUpdate } from "./useProfileUpdate";

export type ProfileFieldName = keyof IProfileUpdate;

// Fields that save on their own, one request each; the mark next to a field shows its own save only
export const useProfileFields = () => {
  const { profileData } = useProfile();
  const { updateProfile, updateProfileIsPending, updateProfileIsError } = useProfileUpdate();
  const [savingField, setSavingField] = useState<ProfileFieldName | null>(null);

  const save = (field: ProfileFieldName, body: IProfileUpdate) => {
    setSavingField(field);
    updateProfile(body);
  };

  const status = (field: ProfileFieldName) => (
    <SaveStatus isPending={updateProfileIsPending && savingField === field} isError={updateProfileIsError} />
  );

  return { profileData, save, status };
};
