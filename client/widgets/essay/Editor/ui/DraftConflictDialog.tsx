"use client";

import { FC } from "react";
import { LuCopy } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Modal } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { IEssayDraftConflict } from "@/entities/essay";

interface DraftConflictDialogProps {
  conflict: IEssayDraftConflict | null;
  onKeepMine: () => void;
  onTakeTheirs: () => void;
}

// Another tab or device saved this draft in between. Nothing is overwritten until the user picks one
export const DraftConflictDialog: FC<DraftConflictDialogProps> = ({ conflict, onKeepMine, onTakeTheirs }) => {
  const { t } = useTranslation();

  return (
    <Modal
      open={!!conflict}
      // Closing without a choice would leave two texts; the choice is required
      onClose={() => {}}
      tone="warning"
      icon={<LuCopy />}
      title={t("essays.conflict.title")}
      description={t("essays.conflict.text")}
      footer={
        <>
          <Button size="lg" variant="outline" onClick={onTakeTheirs}>
            {t("essays.conflict.takeTheirs")}
          </Button>
          <Button size="lg" onClick={onKeepMine}>
            {t("essays.conflict.keepMine")}
          </Button>
        </>
      }
    >
      {conflict && (
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-neutral-500">{t("essays.conflict.theirs", { count: conflict.wordCount })}</p>
          <p className="max-h-48 overflow-y-auto whitespace-pre-line rounded-xl bg-neutral-100 p-3 text-sm dark:bg-neutral-800">
            {conflict.text || "—"}
          </p>
        </div>
      )}
    </Modal>
  );
};
