"use client";

import { FC } from "react";
import { useTranslation } from "@/shared/i18n";
import { SegmentedControl } from "@/shared/ui";
import { IConfidenceLevel } from "../../model";

// Labels are translation keys under "attempt.confidence"
const OPTIONS = [
  { value: IConfidenceLevel.Low, key: "low" },
  { value: IConfidenceLevel.Medium, key: "medium" },
  { value: IConfidenceLevel.High, key: "high" },
] as const;

interface ConfidencePickerProps {
  value?: IConfidenceLevel;
  onChange: (value: IConfidenceLevel) => void;
}

// "How sure are you?" next to an answer: low, medium or high, optional
export const ConfidencePicker: FC<ConfidencePickerProps> = ({ value, onChange }) => {
  const { t } = useTranslation();

  return (
    <SegmentedControl
      label={t("attempt.confidenceShort")}
      value={value ?? null}
      // Low is 0, so only null means "nothing chosen": a truthiness check swallowed "Not sure"
      onChange={(next) => next !== null && onChange(next)}
      size="sm"
      fit
      options={OPTIONS.map((option) => ({ value: option.value, label: t(`attempt.confidence.${option.key}`) }))}
    />
  );
};
