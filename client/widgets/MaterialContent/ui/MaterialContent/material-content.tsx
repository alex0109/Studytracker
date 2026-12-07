"use client";

import { useTranslation } from "@/shared/i18n";
import { FC, ReactNode, useEffect, useRef, useState } from "react";
import {
  MaterialStatusEnum,
  MaterialTypeEnum,
  materialHistoryTab,
  materialInterface,
  MaterialInterfaceEnum,
  MaterialFirstScreenEnum,
  useMaterialExact,
  LibraryCopyBadge,
} from "@/entities/material";
import { MaterialTextContent, MaterialTitle } from "@/features/material/update-material";
import { Skeleton } from "@/shared/radix-ui";
import { useActiveSectionContext } from "@/shared/context";
import { SwitchInterface } from "@/shared/ui/SwitchInterface";
import { RichTextViewer } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { LuDownload, LuInfo, LuUsers } from "react-icons/lu";
import { AddFromSelection } from "@/features/dictionary/add-from-selection";
import { IDictionaryResponse } from "@/entities/dictionary";
import { MaterialActions } from "../MaterialActions/material-actions";
import { MaterialProperties } from "../MaterialProperties/material-properties";
import { MaterialPodcast } from "../MaterialPodcast/material-podcast";
import { MaterialVideo } from "../MaterialVideo/material-video";

// Blocks of other widgets, put in by the page: a widget doesn't build another one itself
export interface IMaterialContentSlots {
  questions: ReactNode;
  attempts: ReactNode;
  deadlinePlan: ReactNode;
  subjects: ReactNode;
  deadline: ReactNode;
  // The History tab; left out while material history is off for the user
  history?: ReactNode;
  // Study groups of the material, under its properties
  groups?: ReactNode;
}

interface MaterialContentType {
  id: string;
  link: string | undefined;
  status: MaterialStatusEnum;
  title: string;
  type: MaterialTypeEnum;
  createdAt: Date;
  isImported?: boolean;
  isFromLibrary?: boolean;
  importedAt?: Date;
  // A library copy that follows the library: its title, type, link and text are read-only
  isLocked?: boolean;
  // Its library material was removed, so no more updates come
  sourceRemoved?: boolean;
  // A copy following a study group owner's material instead of the library
  isFromGroup?: boolean;
  // Opens a dictionary of this material, e.g. after a word was added from the text
  onOpenDictionary?: (dictionary: IDictionaryResponse) => void;
  // Right after the material was made: its text with the cursor in it, or its questions
  startScreen?: MaterialFirstScreenEnum;
  slots: IMaterialContentSlots;
}

export const MaterialContent: FC<MaterialContentType> = ({
  id,
  link,
  status,
  title,
  type,
  createdAt,
  isImported,
  isFromLibrary,
  importedAt,
  isFromGroup,
  isLocked,
  sourceRemoved,
  onOpenDictionary,
  startScreen,
  slots,
}) => {
  const { t, i18n } = useTranslation();
  const { activeSection, setActiveSection } = useActiveSectionContext();
  // Taken once: the text is loaded after this, and the editor focuses when it shows
  const [startWith] = useState(startScreen);

  useEffect(() => {
    if (startWith === MaterialFirstScreenEnum.Questions || startWith === MaterialFirstScreenEnum.CreateQuestion)
      setActiveSection(MaterialInterfaceEnum.Questions);
    else if (startWith === MaterialFirstScreenEnum.Text) setActiveSection(MaterialInterfaceEnum.Material);
  }, [startWith, setActiveSection]);
  const textRef = useRef<HTMLDivElement>(null);
  const [podcastOpen, setPodcastOpen] = useState(false);
  // The list has no content: the text is loaded for the opened material only
  const { exactMaterialData, exactMaterialError } = useMaterialExact(id);

  const dateOf = (value: Date) =>
    new Date(value).toLocaleDateString(i18n.language, { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="flex flex-col w-full p-3 sm:p-5 min-w-0">
      {/* The title first, the two actions beside it, then the properties as a calm list:
          everything that used to sit in one crowded row now has its own place */}
      <header className="mb-4 flex w-full flex-col gap-4">
        {/* On a phone the actions go under the title: beside it they squeezed a long title into
            a column of one or two words per line */}
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{t("materials.createdOn", { date: dateOf(createdAt) })}</span>
              {isFromGroup ? (
                <span
                  title={isLocked ? t("groups.copy.lockedHint") : undefined}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                >
                  <LuUsers aria-hidden /> {t(isLocked ? "groups.copy.badge" : "groups.copy.basedOn")}
                </span>
              ) : isFromLibrary ? (
                <span title={isLocked ? t("library.copy.lockedHint") : undefined}>
                  <LibraryCopyBadge isLocked={isLocked} />
                  {importedAt && <span className="ml-1">{dateOf(importedAt)}</span>}
                </span>
              ) : (
                isImported && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                    <LuDownload aria-hidden />
                    {t("materials.imported")}
                    {importedAt && ` · ${dateOf(importedAt)}`}
                  </span>
                )
              )}
            </p>
            {isLocked ? (
              <h1 className="text-left text-2xl font-semibold break-words text-neutral-900 sm:text-3xl dark:text-neutral-50">{title}</h1>
            ) : (
              <MaterialTitle id={id} title={title} className="-ml-2 px-2 pr-8 text-left text-2xl sm:text-3xl" />
            )}
          </div>
          <MaterialActions
            materialId={id}
            isFromLibrary={isFromLibrary}
            isLocked={isLocked}
            isPodcastOpen={podcastOpen}
            onTogglePodcast={() => setPodcastOpen((value) => !value)}
          />
        </div>

        {isLocked && sourceRemoved && (
          <p className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <LuInfo aria-hidden className="mt-0.5 size-4 shrink-0" /> {t(isFromGroup ? "groups.copy.sourceRemoved" : "library.copy.sourceRemoved")}
          </p>
        )}
        <MaterialProperties
          id={id}
          type={type}
          status={status}
          isLocked={isLocked}
          subjects={slots.subjects}
          deadline={slots.deadline}
        />
        {slots.deadlinePlan}
        {slots.groups}
        {/* Stays open while switching tabs, so listening goes on next to the questions */}
        {podcastOpen && <MaterialPodcast materialId={id} title={title} />}
        {/* Above the tabs too: a question's moment plays the video without leaving the questions */}
        <MaterialVideo
          materialId={id}
          title={title}
          type={type}
          link={link}
          canChangeLink={!isLocked}
          onOpenDictionary={onOpenDictionary}
        />
      </header>
      <SwitchInterface switchInterface={slots.history ? [...materialInterface, materialHistoryTab] : materialInterface} />
      {activeSection === MaterialInterfaceEnum.Questions ? (
        slots.questions
      ) : activeSection === MaterialInterfaceEnum.Attempts ? (
        slots.attempts
      ) : activeSection === MaterialInterfaceEnum.History && slots.history ? (
        slots.history
      ) : (
        <div
          className={cn(
            "flex flex-col items-start gap-3 bg-transparent min-h-[500px] rounded-2xl p-0 sm:p-5",
            // The editor fills the space; read-only text starts at the top instead of floating in the middle
            isLocked ? "justify-start" : "justify-center",
          )}
        >
          {/* The editor reads its text once, so it waits for the loaded one: an empty start
              would be saved over the real text */}
          {exactMaterialData ? (
            <div ref={textRef} className="w-full min-w-0">
              {isLocked ? (
                exactMaterialData.content && <RichTextViewer content={exactMaterialData.content} />
              ) : (
                <MaterialTextContent
                  id={id}
                  content={exactMaterialData.content}
                  autoFocus={startWith === MaterialFirstScreenEnum.Text}
                />
              )}
              <AddFromSelection materialId={id} containerRef={textRef} onOpenDictionary={onOpenDictionary} />
            </div>
          ) : exactMaterialError ? (
            <p className="text-sm text-neutral-500">{t("errors.generic")}</p>
          ) : (
            <Skeleton className="h-[250px] w-full" />
          )}
        </div>
      )}
    </div>
  );
};
