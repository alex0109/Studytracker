"use client";

import { FC, useMemo, useState } from "react";
import { LuLocateFixed } from "react-icons/lu";
import { Skeleton } from "@/shared/radix-ui";
import { FieldSelect } from "@/shared/ui";
import { isLanguage, LANGUAGE_LABELS, LANGUAGES, useLanguage, useTranslation } from "@/shared/i18n";
import { browserTimeZone } from "@/entities/profile";
import { useProfileFields } from "../hooks/useProfileFields";
import { control, Field } from "./field";

// The person and the site: nickname, site language, time zone. Selects save on change, text when the field is left
export const ProfileForm: FC = () => {
  const { t } = useTranslation();
  const { setLanguage } = useLanguage();
  const { profileData, save, status } = useProfileFields();
  const [nickname, setNickname] = useState("");

  const timeZones = useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return [];
    }
  }, []);
  const browserZone = browserTimeZone();

  // The text field follows the server copy until the user types
  const [syncedProfile, setSyncedProfile] = useState<typeof profileData>();
  if (profileData && profileData !== syncedProfile) {
    setSyncedProfile(profileData);
    setNickname(profileData.nickname ?? "");
  }

  if (!profileData) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-xl first:sm:col-span-2" />
        ))}
      </div>
    );
  }

  const saveNickname = () => {
    const value = nickname.trim().replace(/\s+/g, " ");
    if (value !== (profileData.nickname ?? "")) save("nickname", { nickname: value });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={t("profile.nickname")} status={status("nickname")} hint={t("profile.nicknameHint")}>
        <input
          className={control}
          value={nickname}
          maxLength={40}
          autoComplete="nickname"
          onChange={(event) => setNickname(event.target.value)}
          onBlur={saveNickname}
        />
      </Field>

      <Field label={t("profile.interfaceLanguage")} status={status("interfaceLanguage")}>
        <FieldSelect
          aria-label={t("profile.interfaceLanguage")}
          value={profileData.interfaceLanguage}
          onValueChange={(next) => {
            if (!isLanguage(next)) return;
            save("interfaceLanguage", { interfaceLanguage: next });
            setLanguage(next);
          }}
          options={LANGUAGES.map((code) => ({ value: code, label: LANGUAGE_LABELS[code].name, lang: code }))}
        />
      </Field>

      <Field
        label={t("profile.timeZone")}
        status={status("timeZone")}
        hint={t("profile.timeZoneHint")}
        className="sm:col-span-2"
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <FieldSelect
            aria-label={t("profile.timeZone")}
            value={profileData.timeZone ?? ""}
            onValueChange={(zone) => zone && save("timeZone", { timeZone: zone })}
            options={[
              ...(profileData.timeZone ? [] : [{ value: "", label: t("profile.timeZoneUnknown") }]),
              ...timeZones.map((zone) => ({ value: zone, label: zone.replaceAll("_", " ") })),
            ]}
          />
          {browserZone && browserZone !== profileData.timeZone && (
            <button
              type="button"
              onClick={() => save("timeZone", { timeZone: browserZone })}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-dashed border-neutral-300 px-3 text-sm text-neutral-700 transition-colors hover:bg-neutral-100 sm:h-10 dark:border-neutral-600 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <LuLocateFixed aria-hidden />
              {t("profile.useBrowserZone", { zone: browserZone.replaceAll("_", " ") })}
            </button>
          )}
        </div>
      </Field>
    </div>
  );
};
