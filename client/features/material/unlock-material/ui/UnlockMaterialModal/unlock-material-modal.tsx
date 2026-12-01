"use client";

import { FC } from "react";
import { LuLockOpen } from "react-icons/lu";
import { ConfirmModal } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { useMaterialUnlock } from "../../hooks/useMaterialUnlock";

interface UnlockMaterialModalProps {
  materialId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

// One way only: after this the copy is the learner's to edit, and the library's fixes no longer reach it
export const UnlockMaterialModal: FC<UnlockMaterialModalProps> = ({ materialId, open, setOpen }) => {
  const { t } = useTranslation();
  const { unlockMaterial, unlockMaterialIsPending } = useMaterialUnlock(materialId);

  return (
    <ConfirmModal
      open={open}
      onClose={() => setOpen(false)}
      onConfirm={() => unlockMaterial(undefined, { onSuccess: () => setOpen(false) })}
      title={t("library.copy.unlockTitle")}
      description={t("library.copy.unlockText")}
      confirmText={t("library.copy.unlockConfirm")}
      pending={unlockMaterialIsPending}
      tone="neutral"
      icon={<LuLockOpen />}
    />
  );
};
