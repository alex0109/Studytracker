"use client";

import { FC, ReactNode, useState } from "react";
import { LuFeather } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { CreateEssayModal } from "./CreateEssayModal/create-essay-modal";

interface NewEssayButtonProps {
  className?: string;
  materialId?: string;
  size?: "sm" | "lg" | "default";
  variant?: "default" | "outline";
  children?: ReactNode;
}

// Opens the topic picker; the essay is created and opened from there
export const NewEssayButton: FC<NewEssayButtonProps> = ({ className, materialId, size = "lg", variant = "default", children }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button size={size} variant={variant} className={className} onClick={() => setOpen(true)}>
        <LuFeather aria-hidden /> {children ?? t("essays.new")}
      </Button>
      {/* Mounted only while open, so it starts fresh every time */}
      {open && <CreateEssayModal open onClose={() => setOpen(false)} materialId={materialId} />}
    </>
  );
};
