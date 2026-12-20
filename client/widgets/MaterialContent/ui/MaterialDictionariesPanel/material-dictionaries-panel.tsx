"use client";

import { FC, ReactNode } from "react";
import { LuBookA } from "react-icons/lu";
import { IDictionaryResponse, useDictionaryAll } from "@/entities/dictionary";
import { Skeleton } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { CreateInMaterial } from "../CreateInMaterial/create-in-material";
import { PanelLink } from "../MaterialNotesPanel/panel-link";
import { BackRow } from "../BackRow/back-row";

interface MaterialDictionariesPanelProps {
  materialId: string;
  // The list is fetched only while this tab is open
  enabled: boolean;
  hasSummary: boolean;
  activeDictionaryId?: string;
  onSelect: (dictionary: IDictionaryResponse) => void;
  onCreatedNote: (noteId: string) => void;
  onCreatedDictionary: (dictionary: IDictionaryResponse) => void;
  // An open dictionary, built by the page
  detail?: ReactNode;
  onBack: () => void;
}

// The material's dictionaries: a short list to pick from, or the open dictionary with a way back
export const MaterialDictionariesPanel: FC<MaterialDictionariesPanelProps> = ({
  materialId,
  enabled,
  hasSummary,
  activeDictionaryId,
  onSelect,
  onCreatedNote,
  onCreatedDictionary,
  detail,
  onBack,
}) => {
  const { t } = useTranslation();
  const { dictionariesData, dictionariesIsPending } = useDictionaryAll(materialId, enabled);

  if (detail) {
    return (
      <div className="flex w-full min-w-0 flex-col">
        <BackRow label={t("materials.sidebar.dictionaries")} onClick={onBack} />
        {detail}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 py-2">
      <CreateInMaterial
        materialId={materialId}
        hasSummary={hasSummary}
        onCreatedNote={onCreatedNote}
        onCreatedDictionary={onCreatedDictionary}
      />
      {enabled && dictionariesIsPending ? (
        <Skeleton className="h-11 w-full rounded-xl" />
      ) : !dictionariesData || dictionariesData.length === 0 ? (
        <p className="px-1 py-6 text-center text-sm text-neutral-400 dark:text-neutral-500">
          {t("materials.sidebar.noDictionaries")}
        </p>
      ) : (
        <ul className="flex flex-col gap-0.5">
          {dictionariesData.map((dictionary) => (
            <li key={dictionary.id}>
              <PanelLink
                icon={LuBookA}
                label={dictionary.title}
                isActive={activeDictionaryId === dictionary.id}
                onSelect={() => onSelect(dictionary)}
                trailing={
                  <span className="shrink-0 text-xs tabular-nums text-neutral-400">{dictionary.entries?.length ?? 0}</span>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
