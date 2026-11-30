"use client";

import { FC } from "react";
import { LuLanguages } from "react-icons/lu";
import { FieldSelect } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { ESSAY_LANGUAGES } from "@/entities/essay";
import { useEssayUpdate } from "../model/useEssayUpdate";

// An essay moved from a note may not know its language; the review needs it, so it is asked once
export const EssayLanguagePicker: FC<{ essayId: string }> = ({ essayId }) => {
  const { t } = useTranslation();
  const { updateEssay, updateEssayIsPending } = useEssayUpdate(essayId);

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-800 dark:bg-amber-950/30">
      <p className="flex items-center gap-2 text-sm text-amber-900 dark:text-amber-200">
        <LuLanguages aria-hidden className="shrink-0" /> {t("essays.editor.chooseLanguage")}
      </p>
      <FieldSelect
        value={undefined}
        disabled={updateEssayIsPending}
        placeholder={t("essays.fields.language")}
        onValueChange={(language) => updateEssay({ language })}
        options={ESSAY_LANGUAGES.map((code) => ({ value: code, label: t(`essays.languages.${code}`) }))}
        className="sm:w-56"
      />
    </div>
  );
};
