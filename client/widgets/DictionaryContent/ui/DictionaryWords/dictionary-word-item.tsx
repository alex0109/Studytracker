"use client";

import { useTranslation } from "@/shared/i18n";

import { FC, memo } from "react";
import { Reorder, useDragControls } from "framer-motion";
import { LuGripVertical, LuPencil } from "react-icons/lu";
import {
  EntryTerm,
  IDictionaryEntryResponse,
  PartOfSpeechBadge,
} from "@/entities/dictionary";
import { ArchiveEntryButton } from "@/features/dictionary/update-dictionary-entry";
import { DeleteEntryButton } from "@/features/dictionary/delete-dictionary-entry";
import { ResetProgressButton } from "@/features/dictionary/reset-entry-progress";
import { ExplainWordButton } from "@/features/dictionary/explain-word";
import { FlashcardProgressBadge } from "@/entities/flashcard";
import { LibraryRowMark, OwnMark } from "@/entities/material";
import { Button } from "@/shared/radix-ui";
import { cn } from "@/shared/lib";

interface DictionaryWordItemProps {
  dictionaryId: string;
  entry: IDictionaryEntryResponse;
  onEdit: (entry: IDictionaryEntryResponse) => void;
  onDragEnd: () => void;
  // A library word of a locked copy: archiving and progress stay, editing and deleting don't
  isReadOnly?: boolean;
  isOwn?: boolean;
  canReorder?: boolean;
}

// Up to a hundred rows with their own buttons: a row re-renders only when its word changes
export const DictionaryWordItem: FC<DictionaryWordItemProps> = memo(function DictionaryWordItem({
  dictionaryId,
  entry,
  onEdit,
  onDragEnd,
  isReadOnly,
  isOwn,
  canReorder = true,
}) {
  const { t } = useTranslation();
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={entry}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      // On a phone the buttons move under the word instead of squeezing it
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border-3 border-white dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 p-3",
        entry.isArchived && "opacity-60",
      )}
    >
      {canReorder && (
        <button
          type="button"
          aria-label={t("dictionary.dragToReorder")}
          onPointerDown={(e) => controls.start(e)}
          className="p-1 cursor-grab active:cursor-grabbing touch-none text-neutral-400 hover:text-neutral-600"
        >
          <LuGripVertical />
        </button>
      )}

      <div className="flex min-w-0 flex-1 basis-[calc(100%-3rem)] flex-col gap-1 sm:basis-0">
        <div className="flex flex-wrap items-center gap-2">
          <EntryTerm term={entry.term} article={entry.article} className="text-lg font-bold break-words" />
          {entry.transcription && (
            <span className="text-sm text-neutral-500">
              {entry.transcription}
            </span>
          )}
          <PartOfSpeechBadge partOfSpeech={entry.partOfSpeech} />
          {!entry.isArchived && (
            <FlashcardProgressBadge progress={entry.progress} />
          )}
          {isOwn && <OwnMark />}
          {entry.isArchived && (
            <span className="rounded-xl bg-neutral-200 dark:bg-neutral-700 px-2 py-0.5 text-xs text-neutral-600 dark:text-neutral-300">
              {t("dictionary.archived")}
            </span>
          )}
        </div>
        <p className="text-neutral-700 dark:text-neutral-300 break-words">
          {entry.translation}
        </p>
        {entry.example && (
          <p className="text-xs italic text-neutral-500 truncate">
            &ldquo;{entry.example}&rdquo;
          </p>
        )}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1">
        <ExplainWordButton entry={entry} />
        {isReadOnly ? (
          <LibraryRowMark className="px-2" />
        ) : (
          <Button
            variant="ghost"
            size="icon"
            title={t("dictionary.editWord")}
            aria-label={t("dictionary.editWord")}
            onClick={() => onEdit(entry)}
          >
            <LuPencil />
          </Button>
        )}
        {entry.progress && (
          <ResetProgressButton
            dictionaryId={dictionaryId}
            entryId={entry.id}
          />
        )}
        <ArchiveEntryButton
          dictionaryId={dictionaryId}
          entryId={entry.id}
          isArchived={entry.isArchived}
        />
        {!isReadOnly && <DeleteEntryButton dictionaryId={dictionaryId} entryId={entry.id} />}
      </div>
    </Reorder.Item>
  );
});
