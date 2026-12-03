"use client";

import { FC } from "react";
import { SegmentedControl } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { CardDirection } from "../../lib/card-direction";

const OPTIONS: CardDirection[] = ["term", "translation", "mixed"];

// "First show": the word, the translation, or mixed
export const DirectionSwitch: FC<{ value: CardDirection; onChange: (value: CardDirection) => void }> = ({ value, onChange }) => {
  const { t } = useTranslation();

  return (
    <SegmentedControl
      label={t("flashcards.direction.label")}
      value={value}
      onChange={onChange}
      className="max-w-[460px]"
      options={OPTIONS.map((option) => ({ value: option, label: t(`flashcards.direction.${option}`) }))}
    />
  );
};
