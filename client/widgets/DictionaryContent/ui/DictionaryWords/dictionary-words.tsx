"use client";

import { useTranslation } from "@/shared/i18n";

import { FC, useCallback, useEffect, useRef, useState } from "react";
import { Reorder } from "framer-motion";
import { LuPlus, LuSparkles } from "react-icons/lu";
import { IDictionaryEntryResponse } from "@/entities/dictionary";
import { AddEntryModal } from "@/features/dictionary/create-dictionary-entry";
import { GenerateEntriesModal } from "@/features/dictionary/generate-dictionary-entries";
import { EditEntryModal } from "@/features/dictionary/update-dictionary-entry";
import { useDictionaryEntriesReorder } from "@/features/dictionary/reorder-dictionary-entries";
import { Button } from "@/shared/radix-ui";
import { DictionaryWordItem } from "./dictionary-word-item";
import { EmptyWords } from "./empty-words";

interface DictionaryWordsProps {
  dictionaryId: string;
  materialId: string;
  entries: IDictionaryEntryResponse[];
  // A locked library copy: its library words can't be edited or moved, the learner's own can
  isLocked?: boolean;
  // A course just made: its first word is added at once
  startAdding?: boolean;
  onStarted?: () => void;
}

export const DictionaryWords: FC<DictionaryWordsProps> = ({
  dictionaryId,
  materialId,
  entries,
  isLocked = false,
  startAdding = false,
  onStarted,
}) => {
  const { t } = useTranslation();
  const [addOpen, setAddOpen] = useState(startAdding);
  // Said once: the words come back after practice without opening it again
  useEffect(() => {
    if (startAdding) onStarted?.();
  }, [startAdding, onStarted]);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<
    IDictionaryEntryResponse | undefined
  >(undefined);

  const [orderedEntries, setOrderedEntries] = useState(entries);
  const orderedEntriesRef = useRef(entries);

  const { reorderEntries } = useDictionaryEntriesReorder(dictionaryId);
  const hasSyncedWords = entries.some((entry) => entry.isSynced);

  // A new list from the server replaces the local order
  const [shownEntries, setShownEntries] = useState(entries);
  if (entries !== shownEntries) {
    setShownEntries(entries);
    setOrderedEntries(entries);
  }

  useEffect(() => {
    orderedEntriesRef.current = entries;
  }, [entries]);

  const handleReorder = (nextEntries: IDictionaryEntryResponse[]) => {
    setOrderedEntries(nextEntries);
    orderedEntriesRef.current = nextEntries;
  };

  // Stable handlers keep the memoized word rows from re-rendering when a modal opens
  const commitOrder = useCallback(() => {
    const nextIds = orderedEntriesRef.current.map((entry) => entry.id);
    const isChanged = nextIds.some((id, index) => id !== entries[index]?.id);

    if (isChanged) reorderEntries(nextIds);
  }, [entries, reorderEntries]);

  const onEditHandler = useCallback((entry: IDictionaryEntryResponse) => {
    setEditingEntry(entry);
    setEditOpen(true);
  }, []);

  return (
    <div className="flex flex-col w-full">
      <div className="w-full flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-5 justify-center items-center my-5">
        <Button
          size="lg"
          className="lg:w-[250px] md:w-[180px] sm:w-[180px] w-full"
          onClick={() => setAddOpen(true)}
        >
          <LuPlus /> {t("dictionary.addWord")}
        </Button>
        <Button
          size="lg"
          className="lg:w-[250px] md:w-[180px] sm:w-[180px] w-full bg-violet-700 text-white hover:bg-violet-800"
          onClick={() => setGenerateOpen(true)}
        >
          <LuSparkles /> {t("dictionary.generate.title")}
        </Button>
      </div>

      {orderedEntries.length > 0 ? (
        <Reorder.Group
          axis="y"
          values={orderedEntries}
          onReorder={handleReorder}
          className="flex flex-col gap-3"
        >
          {orderedEntries.map((entry) => (
            <DictionaryWordItem
              key={entry.id}
              dictionaryId={dictionaryId}
              entry={entry}
              onEdit={onEditHandler}
              onDragEnd={commitOrder}
              isReadOnly={isLocked && !!entry.isSynced}
              isOwn={isLocked && !entry.isSynced}
              // The library's order is kept, so a dictionary with library words isn't reordered
              canReorder={!isLocked || !hasSyncedWords}
            />
          ))}
        </Reorder.Group>
      ) : (
        <EmptyWords />
      )}

      <AddEntryModal
        dictionaryId={dictionaryId}
        open={addOpen}
        setOpen={setAddOpen}
      />
      <GenerateEntriesModal
        dictionaryId={dictionaryId}
        materialId={materialId}
        open={generateOpen}
        setOpen={setGenerateOpen}
      />
      <EditEntryModal
        dictionaryId={dictionaryId}
        entry={editingEntry}
        open={editOpen}
        setOpen={setEditOpen}
      />
    </div>
  );
};
