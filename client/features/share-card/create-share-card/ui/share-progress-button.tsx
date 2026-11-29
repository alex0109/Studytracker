"use client";

import { FC, useState } from "react";
import { LuShare2 } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { Button } from "@/shared/radix-ui";
import { CreateShareCardModal } from "./create-share-card-modal";

// "Share progress" of a material: opens the card editor with this material
export const ShareProgressButton: FC<{ materialId: string; className?: string }> = ({ materialId, className }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" className={className} onClick={() => setOpen(true)}>
        <LuShare2 /> {t("shareCards.creator.open")}
      </Button>
      {open && <CreateShareCardModal open onClose={() => setOpen(false)} materialId={materialId} />}
    </>
  );
};
