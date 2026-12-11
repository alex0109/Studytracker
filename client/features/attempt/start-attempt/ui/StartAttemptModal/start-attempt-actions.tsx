"use client";

import { FC } from "react";
import { LuPlay } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { ModalFooter, Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";

interface StartAttemptActionsProps {
  // The form the start button submits; none while the choice is still loading
  formId?: string;
  busy?: boolean;
  disabled?: boolean;
  // How many questions the attempt takes, when the choice is valid
  questions?: number;
  onCancel: () => void;
}

// Pinned at the bottom of the dialog, so Start stays in reach however long the form gets.
// Also shown while loading, so the buttons don't jump in afterwards
export const StartAttemptActions: FC<StartAttemptActionsProps> = ({
  formId,
  busy = false,
  disabled = false,
  questions,
  onCancel,
}) => {
  const { t } = useTranslation();

  return (
    <ModalFooter>
      <Button type="button" size="lg" variant="outline" onClick={onCancel}>
        {t("common.cancel")}
      </Button>
      <Button
        type="submit"
        form={formId}
        size="lg"
        disabled={busy || disabled || !formId}
        className="bg-emerald-600 text-white hover:bg-emerald-700"
      >
        {busy ? <Spinner /> : <LuPlay aria-hidden />}
        {questions === undefined ? t("exam.start") : t("exam.startWith", { count: questions })}
      </Button>
    </ModalFooter>
  );
};
