"use client";

import { FC } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LuDownload, LuLibrary } from "react-icons/lu";
import { TruncatedText } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { IMaterialResponse, usePrefetchMaterial } from "@/entities/material";
import { MATERIAL_TYPE_ICONS } from "../../lib/sidebar-icons";

interface MaterialRowProps {
  material: IMaterialResponse;
  // This material is the one open next to the list (its notes and dictionaries live inside it now)
  isActive: boolean;
  onOpenMaterial: () => void;
}

// Just the material: its name and a mark for a copy. Notes and dictionaries moved onto the
// material's own page, so the list stays a flat, quiet column
export const MaterialRow: FC<MaterialRowProps> = ({ material, isActive, onOpenMaterial }) => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const prefetchMaterial = usePrefetchMaterial();

  const TypeIcon = MATERIAL_TYPE_ICONS[material.type] ?? MATERIAL_TYPE_ICONS.article;

  return (
    <button
      type="button"
      onClick={onOpenMaterial}
      onMouseEnter={() => prefetchMaterial(material.id)}
      onFocus={() => prefetchMaterial(material.id)}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors",
        "outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/60",
        !isActive && "hover:bg-neutral-900/5 dark:hover:bg-white/5",
      )}
    >
      {isActive && (
        <motion.span
          layoutId="materials-sidebar-active"
          aria-hidden
          className="absolute inset-0 rounded-xl bg-white shadow-sm ring-1 ring-neutral-900/5 dark:bg-neutral-800 dark:ring-white/5"
          transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
        />
      )}

      <span
        aria-hidden
        className={cn(
          "relative flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
          isActive
            ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
            : "bg-neutral-200/70 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
        )}
      >
        {TypeIcon && <TypeIcon className="size-4" />}
      </span>

      {/* Just the name: status and subjects live on the material's page */}
      <TruncatedText
        text={material.title}
        lines={2}
        className="relative min-w-0 flex-1 self-center text-sm font-medium leading-snug text-neutral-900 select-none dark:text-neutral-100"
      />

      {material.isFromLibrary ? (
        <LuLibrary
          title={t("library.fromLibrary")}
          aria-label={t("library.fromLibrary")}
          className="relative shrink-0 text-emerald-600"
        />
      ) : material.isImported ? (
        <LuDownload
          title={t("materials.imported")}
          aria-label={t("materials.imported")}
          className="relative shrink-0 text-sky-600"
        />
      ) : null}
    </button>
  );
};
