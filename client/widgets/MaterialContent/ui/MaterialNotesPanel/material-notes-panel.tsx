"use client";

import { FC, ReactNode } from "react";
import { LuNotebookPen } from "react-icons/lu";
import { INoteResponse, NoteTypeEnum, usePrefetchNote } from "@/entities/note";
import { IDictionaryResponse } from "@/entities/dictionary";
import { useTranslation } from "@/shared/i18n";
import { NOTE_TYPE_ICONS } from "../../lib/note-icons";
import { CreateInMaterial } from "../CreateInMaterial/create-in-material";
import { PanelLink } from "./panel-link";
import { BackRow } from "../BackRow/back-row";

interface MaterialNotesPanelProps {
  materialId: string;
  notes: INoteResponse[];
  activeNoteId?: string;
  onSelect: (noteId: string) => void;
  onCreatedNote: (noteId: string) => void;
  onCreatedDictionary: (dictionary: IDictionaryResponse) => void;
  // An open note, built by the page; while it is here the list steps aside
  detail?: ReactNode;
  onBack: () => void;
}

// The material's notes: a short list to pick from, or the open note with a way back.
// A library copy can still add its own notes, so creating is offered even there
export const MaterialNotesPanel: FC<MaterialNotesPanelProps> = ({
  materialId,
  notes,
  activeNoteId,
  onSelect,
  onCreatedNote,
  onCreatedDictionary,
  detail,
  onBack,
}) => {
  const { t } = useTranslation();
  const prefetchNote = usePrefetchNote();

  if (detail) {
    return (
      <div className="flex w-full min-w-0 flex-col">
        <BackRow label={t("materials.sidebar.notes")} onClick={onBack} />
        {detail}
      </div>
    );
  }

  const hasSummary = notes.some((note) => note.type === NoteTypeEnum.summary);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 py-2">
      <CreateInMaterial
        materialId={materialId}
        hasSummary={hasSummary}
        onCreatedNote={onCreatedNote}
        onCreatedDictionary={onCreatedDictionary}
      />
      {notes.length === 0 ? (
        <p className="px-1 py-6 text-center text-sm text-neutral-400 dark:text-neutral-500">
          {t("materials.sidebar.noNotes")}
        </p>
      ) : (
        <ul className="flex flex-col gap-0.5">
          {notes.map((note) => (
            <li key={note.id}>
              <PanelLink
                icon={NOTE_TYPE_ICONS[note.type] ?? LuNotebookPen}
                label={note.title}
                isActive={note.id === activeNoteId}
                onPrefetch={() => prefetchNote(materialId, note.id)}
                onSelect={() => onSelect(note.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
