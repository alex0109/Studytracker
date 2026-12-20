"use client";

import { useTranslation } from "@/shared/i18n";
import { FC, ReactNode, useRef, useState } from "react";
import {
  MaterialStatusEnum,
  MaterialTypeEnum,
  MaterialInterfaceEnum,
  MaterialFirstScreenEnum,
  useMaterialExact,
  LibraryCopyBadge,
} from "@/entities/material";
import { MaterialTextContent, MaterialTitle } from "@/features/material/update-material";
import { Skeleton } from "@/shared/radix-ui";
import { RichTextViewer } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { LuDownload, LuInfo, LuUsers } from "react-icons/lu";
import { AddFromSelection } from "@/features/dictionary/add-from-selection";
import { IDictionaryResponse } from "@/entities/dictionary";
import { INoteResponse, NoteTypeEnum } from "@/entities/note";
import { MaterialActions } from "../MaterialActions/material-actions";
import { MaterialProperties } from "../MaterialProperties/material-properties";
import { MaterialPodcast } from "../MaterialPodcast/material-podcast";
import { MaterialVideo } from "../MaterialVideo/material-video";
import { MaterialTabs } from "../MaterialTabs/material-tabs";
import { MaterialNotesPanel } from "../MaterialNotesPanel/material-notes-panel";
import { MaterialDictionariesPanel } from "../MaterialDictionariesPanel/material-dictionaries-panel";

// Blocks of other widgets, put in by the page: a widget doesn't build another one itself
export interface IMaterialContentSlots {
  questions: ReactNode;
  attempts: ReactNode;
  subjects: ReactNode;
  // The History tab; left out while material history is off for the user
  history?: ReactNode;
  // Each already an icon with its own window, shown in the action row
  deadlineAction: ReactNode;
  groupAction?: ReactNode;
  // An open note or dictionary, built by the page and shown inside the matching tab
  noteDetail?: ReactNode;
  dictionaryDetail?: ReactNode;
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
  // The material's notes, for the Notes tab's list
  notes: INoteResponse[];
  activeNoteId?: string;
  activeDictionaryId?: string;
  // Opens one of the material's notes / dictionaries, e.g. from the list or after a word was added
  onOpenNote: (noteId: string) => void;
  onOpenDictionary: (dictionary: IDictionaryResponse) => void;
  // Leaves an open note or dictionary, back to the material (clears the selection)
  onClearSelection: () => void;
  // Right after the material was made: its text with the cursor in it, or its questions
  startScreen?: MaterialFirstScreenEnum;
  slots: IMaterialContentSlots;
}

const firstTab = (screen?: MaterialFirstScreenEnum) =>
  screen === MaterialFirstScreenEnum.Questions || screen === MaterialFirstScreenEnum.CreateQuestion
    ? MaterialInterfaceEnum.Questions
    : MaterialInterfaceEnum.Material;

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
  notes,
  activeNoteId,
  activeDictionaryId,
  onOpenNote,
  onOpenDictionary,
  onClearSelection,
  startScreen,
  slots,
}) => {
  const { t, i18n } = useTranslation();
  // Taken once: the text is loaded after this, and the editor focuses when it shows
  const [startWith] = useState(startScreen);

  // The user's choice among the material-level tabs. An open note or dictionary lives in the
  // address and wins over it, so selecting one from anywhere (list, toast, deep link) shows it
  // without an effect; "back" sets the tab to its list before clearing the selection
  const [chosen, setChosen] = useState<MaterialInterfaceEnum>(() => firstTab(startScreen));
  const tab = activeNoteId
    ? MaterialInterfaceEnum.Notes
    : activeDictionaryId
      ? MaterialInterfaceEnum.Dictionaries
      : chosen;

  const textRef = useRef<HTMLDivElement>(null);
  const [podcastOpen, setPodcastOpen] = useState(false);
  // The list has no content: the text is loaded for the opened material only
  const { exactMaterialData, exactMaterialError } = useMaterialExact(id);

  const dateOf = (value: Date) =>
    new Date(value).toLocaleDateString(i18n.language, { day: "numeric", month: "short", year: "numeric" });

  const hasSummary = notes.some((note) => note.type === NoteTypeEnum.summary);

  // A note or dictionary is open in its tab: the material's chrome steps aside to keep the focus on it
  const showChrome = !(activeNoteId && slots.noteDetail) && !(activeDictionaryId && slots.dictionaryDetail);

  // Every tab leaves an open note or dictionary first, so the material-level tabs always land on the material
  const selectTab = (next: MaterialInterfaceEnum) => {
    if (activeNoteId || activeDictionaryId) onClearSelection();
    setChosen(next);
  };

  // Leaves an open note or dictionary back to its own list, wherever it was opened from
  const backTo = (list: MaterialInterfaceEnum) => () => {
    setChosen(list);
    onClearSelection();
  };

  const panel = () => {
    switch (tab) {
      case MaterialInterfaceEnum.Notes:
        return (
          <MaterialNotesPanel
            materialId={id}
            notes={notes}
            activeNoteId={activeNoteId}
            onSelect={onOpenNote}
            onCreatedNote={onOpenNote}
            onCreatedDictionary={onOpenDictionary}
            detail={slots.noteDetail}
            onBack={backTo(MaterialInterfaceEnum.Notes)}
          />
        );
      case MaterialInterfaceEnum.Dictionaries:
        return (
          <MaterialDictionariesPanel
            materialId={id}
            enabled={tab === MaterialInterfaceEnum.Dictionaries}
            hasSummary={hasSummary}
            activeDictionaryId={activeDictionaryId}
            onSelect={onOpenDictionary}
            onCreatedNote={onOpenNote}
            onCreatedDictionary={onOpenDictionary}
            detail={slots.dictionaryDetail}
            onBack={backTo(MaterialInterfaceEnum.Dictionaries)}
          />
        );
      case MaterialInterfaceEnum.Questions:
        return slots.questions;
      case MaterialInterfaceEnum.Attempts:
        return slots.attempts;
      case MaterialInterfaceEnum.History:
        return slots.history;
      default:
        return (
          <div
            className={cn(
              "flex min-h-[500px] flex-col items-start gap-3 rounded-2xl bg-transparent p-0 sm:p-5",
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
        );
    }
  };

  return (
    <div className="flex w-full min-w-0 flex-col p-3 sm:p-5">
      {/* The title leads, centred; the quiet properties and icon-only actions sit under it */}
      <header className="mb-2 flex w-full flex-col items-center gap-4">
        <div className="flex w-full max-w-2xl flex-col items-center gap-1.5">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
            {/* A copy's date is the day it was made here, same as "created": only the badge's date is shown */}
            {isFromGroup ? (
              <span
                title={isLocked ? t("groups.copy.lockedHint") : undefined}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              >
                <LuUsers aria-hidden /> {t(isLocked ? "groups.copy.badge" : "groups.copy.basedOn")}
                {importedAt && <span className="font-normal">· {dateOf(importedAt)}</span>}
              </span>
            ) : isFromLibrary ? (
              <span title={isLocked ? t("library.copy.lockedHint") : undefined}>
                <LibraryCopyBadge isLocked={isLocked} />
                {importedAt && <span className="ml-1">{dateOf(importedAt)}</span>}
              </span>
            ) : isImported ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                <LuDownload aria-hidden />
                {t("materials.imported")}
                {importedAt && ` · ${dateOf(importedAt)}`}
              </span>
            ) : (
              <span>{t("materials.createdOn", { date: dateOf(createdAt) })}</span>
            )}
          </p>
          {isLocked ? (
            <h1 className="text-center text-xl font-semibold break-words text-neutral-900 sm:text-2xl dark:text-neutral-50">
              {title}
            </h1>
          ) : (
            <MaterialTitle id={id} title={title} className="text-xl sm:text-2xl" />
          )}
        </div>

        {showChrome && (
          <>
            {isLocked && sourceRemoved && (
              <p className="flex max-w-md items-start gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <LuInfo aria-hidden className="mt-0.5 size-4 shrink-0" />{" "}
                {t(isFromGroup ? "groups.copy.sourceRemoved" : "library.copy.sourceRemoved")}
              </p>
            )}
            <MaterialProperties id={id} type={type} status={status} isLocked={isLocked} subjects={slots.subjects} />
            <MaterialActions
              materialId={id}
              isFromLibrary={isFromLibrary}
              isLocked={isLocked}
              isPodcastOpen={podcastOpen}
              onTogglePodcast={() => setPodcastOpen((value) => !value)}
              deadlineAction={slots.deadlineAction}
              groupAction={slots.groupAction}
            />
            {/* Stays open while switching tabs, so listening goes on next to the questions */}
            {podcastOpen && (
              <div className="w-full max-w-2xl">
                <MaterialPodcast materialId={id} title={title} />
              </div>
            )}
            {/* A question's moment plays the video without leaving the questions, so it stays above the tabs */}
            <div className="w-full">
              <MaterialVideo
                materialId={id}
                title={title}
                type={type}
                link={link}
                canChangeLink={!isLocked}
                onOpenDictionary={onOpenDictionary}
              />
            </div>
          </>
        )}
      </header>

      <MaterialTabs active={tab} onSelect={selectTab} hasHistory={!!slots.history} />

      <div className="w-full min-w-0">{panel()}</div>
    </div>
  );
};
