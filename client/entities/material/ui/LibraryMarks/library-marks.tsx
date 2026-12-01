"use client";

import { FC } from "react";
import { LuLibrary, LuLock, LuUser } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

// "Yours" next to what the learner added to a locked library copy, so it is told apart from the library's
export const OwnMark: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
        className,
      )}
    >
      <LuUser aria-hidden className="size-3" /> {t("library.copy.own")}
    </span>
  );
};

// A row of a locked copy that comes from the library: read-only, says why instead of a missing pencil
export const LibraryRowMark: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();

  return (
    <span
      title={t("library.copy.readOnlyHint")}
      className={cn("inline-flex shrink-0 items-center gap-1 text-xs text-neutral-400 dark:text-neutral-500", className)}
    >
      <LuLock aria-hidden className="size-3" />
      <span className="sr-only">{t("library.copy.readOnlyHint")}</span>
    </span>
  );
};

// The material's own badge in its header: from the library, and whether it still follows it
export const LibraryCopyBadge: FC<{ isLocked?: boolean; className?: string }> = ({ isLocked, className }) => {
  const { t } = useTranslation();

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-700 dark:bg-sky-950 dark:text-sky-300",
        className,
      )}
    >
      <LuLibrary aria-hidden /> {isLocked ? t("library.copy.badge") : t("library.copy.basedOn")}
    </span>
  );
};
