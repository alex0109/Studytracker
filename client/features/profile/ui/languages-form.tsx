"use client";

import { FC } from "react";
import { Skeleton } from "@/shared/radix-ui";
import { FieldSelect } from "@/shared/ui";
import { isLanguage, LANGUAGE_LABELS, useTranslation } from "@/shared/i18n";
import { EXPLANATION_LANGUAGES, OTHER_LANGUAGE, QUESTION_LANGUAGE } from "@/entities/profile";
import { useProfileFields } from "../hooks/useProfileFields";
import { Field } from "./field";

// The languages of learning: the one studied, the native one, and the one AI explains in. Each saves on change
export const LanguagesForm: FC = () => {
  const { t } = useTranslation();
  const { profileData, save, status } = useProfileFields();

  if (!profileData) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-xl last:sm:col-span-2" />
        ))}
      </div>
    );
  }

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

      <Field label={t("profile.nativeLanguage")} status={status("nativeLanguage")}>
        <FieldSelect
          aria-label={t("profile.nativeLanguage")}
          value={profileData.nativeLanguage ?? ""}
          onValueChange={(next) => save("nativeLanguage", { nativeLanguage: next })}
          options={languageOptions}
        />
      </Field>

      <Field
        label={t("profile.explanationLanguage")}
        status={status("explanationLanguage")}
        hint={t("profile.explanationHint")}
        className="sm:col-span-2"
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
    </div>
  );
};
