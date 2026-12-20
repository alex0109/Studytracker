"use client";

import { FC, ReactNode } from "react";
import { IconType } from "react-icons";
import { LuBookMarked, LuCircleDashed, LuShapes } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { MaterialStatusEnum, MaterialTypeEnum } from "@/entities/material";
import { MaterialStatus, MaterialType } from "@/features/material/update-material";

const Property: FC<{ icon: IconType; label: string; children: ReactNode }> = ({ icon: Icon, label, children }) => (
  // A full-width row when stacked (phone); a compact inline item when the three sit in a row
  <div className="flex min-h-9 items-center gap-3 sm:min-h-0 sm:gap-2">
    <dt className="flex w-24 shrink-0 items-center gap-2 text-sm text-neutral-500 sm:w-auto dark:text-neutral-400">
      <Icon aria-hidden className="size-4 shrink-0" />
      <span className="truncate">{label}</span>
    </dt>
    <dd className="min-w-0 flex-1 sm:flex-none">{children}</dd>
  </div>
);

interface MaterialPropertiesProps {
  id: string;
  type: MaterialTypeEnum;
  status: MaterialStatusEnum;
  // A locked library copy keeps the library's type
  isLocked?: boolean;
  // The subjects, put in by the page
  subjects: ReactNode;
}

// What is set rather than written — type, status, subjects — in one compact, quiet card.
// The deadline moved to the action row, where it opens its own window
export const MaterialProperties: FC<MaterialPropertiesProps> = ({ id, type, status, isLocked, subjects }) => {
  const { t } = useTranslation();

  return (
    <dl className="mx-auto flex w-full max-w-md flex-col gap-0.5 rounded-2xl border border-neutral-200 bg-white/60 px-3 py-1.5 sm:max-w-3xl sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-5 sm:gap-y-1 sm:rounded-none sm:border-0 sm:border-b sm:bg-transparent sm:px-2 sm:pb-3 dark:border-neutral-800 dark:bg-neutral-900/50 sm:dark:bg-transparent">
      <Property icon={LuShapes} label={t("materials.typeLabel")}>
        {isLocked ? (
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200">{t(`materials.types.${type}`)}</span>
        ) : (
          <MaterialType id={id} type={type} />
        )}
      </Property>
      <Property icon={LuCircleDashed} label={t("materials.statusLabel")}>
        <MaterialStatus id={id} materialStatus={status} showLabel={false} />
      </Property>
      <Property icon={LuBookMarked} label={t("tags.label")}>
        {subjects}
      </Property>
    </dl>
  );
};
