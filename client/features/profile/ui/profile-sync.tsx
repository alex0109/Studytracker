"use client";

import { FC, useEffect } from "react";
import { browserTimeZone, IProfileUpdate, useProfile } from "@/entities/profile";
import { useTranslation } from "@/shared/i18n";
import { clearReferralCookie, readReferralCookie } from "@/shared/lib";
import { useProfileUpdate } from "../hooks/useProfileUpdate";

// Gives the server what it can't know: the browser's time zone on the first visit (a chosen one
// is never overwritten, the profile page offers the browser's instead) and the site language,
// which emails and background jobs need too. Renders nothing
export const ProfileSync: FC = () => {
  const { i18n } = useTranslation();
  const { profileData } = useProfile();
  const { updateProfile } = useProfileUpdate(true);

  useEffect(() => {
    if (!profileData) return;

    const changes: IProfileUpdate = {};
    const timeZone = browserTimeZone();
    const referralCode = readReferralCookie();

    if (!profileData.timeZone && timeZone) changes.timeZone = timeZone;
    // The first save of a new account carries the code of the card link it came by; once the profile
    // has a time zone it was saved before, and the code has done its job or never could
    if (referralCode && !profileData.timeZone) changes.referralCode = referralCode;
    if (referralCode && profileData.timeZone) clearReferralCookie();
    if (profileData.interfaceLanguage !== i18n.language) changes.interfaceLanguage = i18n.language;

    if (Object.keys(changes).length > 0) updateProfile(changes);
  }, [profileData, i18n.language, updateProfile]);

  return null;
};
