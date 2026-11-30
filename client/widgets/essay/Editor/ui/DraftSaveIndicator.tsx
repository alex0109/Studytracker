"use client";

import { FC } from "react";
import { LuCheck, LuCloudOff, LuLoaderCircle, LuLock, LuPencil, LuTriangleAlert } from "react-icons/lu";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { DraftSaveState } from "../model/useEssayAutosave";

const ICONS = {
  saved: LuCheck,
  unsaved: LuPencil,
  saving: LuLoaderCircle,
  offline: LuCloudOff,
  conflict: LuTriangleAlert,
  locked: LuLock,
} as const;

// Where the text is: saved, waiting, being saved, or kept in this browser until the connection is back
export const DraftSaveIndicator: FC<{ state: DraftSaveState; className?: string }> = ({ state, className }) => {
  const { t } = useTranslation();
  const Icon = ICONS[state];

  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center gap-1.5 text-xs",
        state === "offline" || state === "conflict" || state === "locked" ? "text-amber-700 dark:text-amber-400" : "text-neutral-500 dark:text-neutral-400",
        className,
      )}
    >
      <Icon aria-hidden className={cn("shrink-0", state === "saving" && "animate-spin")} />
      {t(`essays.save.${state}`)}
    </span>
  );
};
