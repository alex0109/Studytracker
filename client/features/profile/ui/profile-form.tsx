"use client";

import { FC, useMemo, useState } from "react";
import { LuLocateFixed } from "react-icons/lu";
import { Skeleton } from "@/shared/radix-ui";
import { FieldSelect, SaveStatus } from "@/shared/ui";
import {
  isLanguage,
  LANGUAGE_LABELS,
  LANGUAGES,
  useLanguage,
  useTranslation,
} from "@/shared/i18n";
import {
  browserTimeZone,
  EXPLANATION_LANGUAGES,
  OTHER_LANGUAGE,
  IProfileUpdate,
  QUESTION_LANGUAGE,
  useProfile,
} from "@/entities/profile";
import { useProfileUpdate } from "../hooks/useProfileUpdate";
import { control, Field } from "./field";

type FieldName = keyof IProfileUpdate;

// Every field saves on its own: selects on change, text when the field is left
export const ProfileForm: FC = () => {
  const { t } = useTranslation();
  const { setLanguage } = useLanguage();
  const { profileData } = useProfile();
  const { updateProfile, updateProfileIsPending, updateProfileIsError } = useProfileUpdate();
  const [savingField, setSavingField] = useState<FieldName | null>(null);
  const [draft, setDraft] = useState({ nickname: "" });

  const timeZones = useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return [];
    }
  }, []);
  const browserZone = browserTimeZone();

  // Text fields follow the server copy until the user types
  const [syncedProfile, setSyncedProfile] = useState<typeof profileData>();
  if (profileData && profileData !== syncedProfile) {
    setSyncedProfile(profileData);
    setDraft({ nickname: profileData.nickname ?? "" });
  }

  if (!profileData) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  const save = (field: FieldName, body: IProfileUpdate) => {
    setSavingField(field);
    updateProfile(body);
  };

  const status = (field: FieldName) => (
    <SaveStatus
      isPending={updateProfileIsPending && savingField === field}
      isError={updateProfileIsError}
    />
  );

  const saveText = (field: "nickname") => {
    const value = draft[field].trim().replace(/\s+/g, " ");
    if (value !== (profileData[field] ?? "")) save(field, { [field]: value });
  };

  const languageOptions = [
    { value: "", label: t("profile.languageNotSet") },
    ...EXPLANATION_LANGUAGES.map(({ code, name }) => ({ value: code, label: name, lang: code })),
    { value: OTHER_LANGUAGE, label: t("profile.languageOther") },
  ];

  const interfaceName = isLanguage(profileData.interfaceLanguage)
    ? LANGUAGE_LABELS[profileData.interfaceLanguage].name
    : profileData.interfaceLanguage;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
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
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-dashed border-neutral-300 px-3 text-sm text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-600 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <LuLocateFixed aria-hidden />
              {t("profile.useBrowserZone", { zone: browserZone.replaceAll("_", " ") })}
            </button>
          )}
        </div>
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
        label={t("profile.explanationLanguage")}
        status={status("explanationLanguage")}
        hint={t("profile.explanationHint")}
      >
        <FieldSelect
          aria-label={t("profile.explanationLanguage")}
          value={profileData.explanationLanguage ?? ""}
          onValueChange={(next) => save("explanationLanguage", { explanationLanguage: next })}
          options={[
            { value: "", label: t("profile.explanationAsInterface", { language: interfaceName }) },
            { value: QUESTION_LANGUAGE, label: t("profile.explanationAsQuestion") },
            ...EXPLANATION_LANGUAGES.map(({ code, name }) => ({ value: code, label: name, lang: code })),
          ]}
        />
      </Field>

      <Field label={t("profile.nativeLanguage")} status={status("nativeLanguage")}>
        <FieldSelect
          aria-label={t("profile.nativeLanguage")}
          value={profileData.nativeLanguage ?? ""}
          onValueChange={(next) => save("nativeLanguage", { nativeLanguage: next })}
          options={languageOptions}
        />
      </Field>

      {/* Asked for when missing: word exercises use it for special letters and the language's own rules */}
      <Field
        label={t("profile.studyLanguage")}
        status={status("studyLanguage")}
        hint={profileData.studyLanguage ? undefined : t("profile.studyLanguageMissing")}
      >
        <FieldSelect
          aria-label={t("profile.studyLanguage")}
          value={profileData.studyLanguage ?? ""}
          onValueChange={(next) => save("studyLanguage", { studyLanguage: next })}
          options={languageOptions}
        />
      </Field>

      <Field label={t("profile.nickname")} status={status("nickname")} hint={t("profile.nicknameHint")}>
        <input
          className={control}
          value={draft.nickname}
          maxLength={40}
          autoComplete="nickname"
          onChange={(event) => setDraft((prev) => ({ ...prev, nickname: event.target.value }))}
          onBlur={() => saveText("nickname")}
        />
      </Field>
    </div>
  );
};
