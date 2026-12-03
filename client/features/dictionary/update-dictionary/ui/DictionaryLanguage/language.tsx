"use client";

import { FC } from "react";
import { LuLanguages } from "react-icons/lu";
import { EXPLANATION_LANGUAGES, OTHER_LANGUAGE, useProfile } from "@/entities/profile";
import { useTranslation } from "@/shared/i18n";
import { FieldSelect, InfoTooltip } from "@/shared/ui";
import { useDictionaryLanguage } from "../../hooks/useDictionaryLanguage";

interface DictionaryLanguageProps {
  dictionaryId: string;
  language: string | null | undefined;
}

// The words' language: the dictionary's own, or the one studied in the profile. Without any, word exercises
// still work, only without special letters and the language's own rules, and the user is told so
export const DictionaryLanguage: FC<DictionaryLanguageProps> = ({ dictionaryId, language }) => {
  const { t } = useTranslation();
  const { profileData } = useProfile();
  const { setLanguage, setLanguageIsPending } = useDictionaryLanguage(dictionaryId);

  const name = (code: string | null | undefined) =>
    code === OTHER_LANGUAGE ? t("profile.languageOther") : EXPLANATION_LANGUAGES.find((x) => x.code === code)?.name;
  const profileLanguage = name(profileData?.studyLanguage);
  const effective = language ?? profileData?.studyLanguage ?? null;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex items-center gap-1.5">
        <LuLanguages aria-hidden className="text-neutral-400" />
        <FieldSelect
          aria-label={t("dictionary.language.label")}
          value={language ?? ""}
          disabled={setLanguageIsPending}
          onValueChange={(next) => setLanguage(next || null)}
          options={[
            {
              value: "",
              label: profileLanguage
                ? t("dictionary.language.asProfile", { language: profileLanguage })
                : t("dictionary.language.notSet"),
            },
            ...EXPLANATION_LANGUAGES.map(({ code, name: label }) => ({ value: code, label, lang: code })),
            { value: OTHER_LANGUAGE, label: t("profile.languageOther") },
          ]}
        />
        <InfoTooltip label={t("dictionary.language.label")} text={t("dictionary.language.hint")} />
      </div>
      {/* What the user has to do is never hidden in a tooltip */}
      {!effective && <p className="text-center text-xs text-amber-700 dark:text-amber-400">{t("dictionary.language.missing")}</p>}
    </div>
  );
};
