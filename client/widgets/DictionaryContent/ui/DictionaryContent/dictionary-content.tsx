"use client";

import { useTranslation } from "@/shared/i18n";

import { FC, useState } from "react";
import { useDictionaryExact } from "@/entities/dictionary";
import { isOwnRow, isReadOnlyRow, OwnMark, useMaterialLock } from "@/entities/material";
import {
  DictionaryDescription,
  DictionaryLanguage,
  DictionaryTitle,
} from "@/features/dictionary/update-dictionary";
import { DictionaryDeleteModal } from "@/features/dictionary/delete-dictionary";
import { FlashcardsPractice } from "@/features/dictionary/practice-dictionary";
import { Subtitle } from "@/shared/ui";
import { Button } from "@/shared/radix-ui";
import { LuTrash2 } from "react-icons/lu";
import { DictionaryWords } from "../DictionaryWords/dictionary-words";
import { LoadingDictionary } from "./loading-dictionary";

interface DictionaryContentProps {
  materialId: string;
  dictionaryId: string;
  onDeleted?: () => void;
  // A course just made: the first word is added at once
  startAdding?: boolean;
}


export const DictionaryContent: FC<DictionaryContentProps> = ({
  materialId,
  dictionaryId,
  onDeleted,
  startAdding = false,
}) => {
  const { t } = useTranslation();
  // Kept until the words show: they wait for the dictionary to load
  const [adding, setAdding] = useState(startAdding);
  const [open, setOpen] = useState(false);
  // While cards are answered the words step aside; they come back when the session ends
  const [practicing, setPracticing] = useState(false);

  const { exactDictionaryData, exactDictionaryIsPending } =
    useDictionaryExact(dictionaryId);
  const lock = useMaterialLock(materialId);

  if (exactDictionaryIsPending) {
    return <LoadingDictionary />;
  }

  if (!exactDictionaryData) {
    return (
      <div className="flex flex-col w-full min-h-[500px] justify-center items-center p-5">
        <Subtitle
          text={t("dictionary.loadError")}
          textStyles="text-neutral-500"
        />
      </div>
    );
  }

  const entries = exactDictionaryData.entries ?? [];
  // A library dictionary of a locked copy: its name stays the library's, and it can't be deleted
  const isReadOnly = isReadOnlyRow(lock, exactDictionaryData);
  const activeEntries = entries.filter((entry) => !entry.isArchived);

  return (
    <div key={dictionaryId} className="flex flex-col w-full p-3 sm:p-5 min-w-0">
      {/* Same layout as a material: counts and the quiet delete on top, then the title */}
      <header className="flex w-full flex-col gap-5 sm:gap-7 mb-2">
        <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {t("dictionary.wordsCount", { count: entries.length })} ·{" "}
            {t("dictionary.inFlashcards", { count: activeEntries.length })}
            {isOwnRow(lock, exactDictionaryData) && <OwnMark className="ml-2" />}
          </p>
          {!isReadOnly && (
            <Button
              variant="ghost"
              aria-label={t("common.delete")}
              title={t("common.delete")}
              className="ml-auto text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
              onClick={() => setOpen(true)}
            >
              <LuTrash2 aria-hidden />
              <span className="hidden sm:inline">{t("common.delete")}</span>
            </Button>
          )}
        </div>
        <div className="flex w-full flex-col items-center gap-2">
          {isReadOnly ? (
            <>
              <h1 className="text-center text-2xl font-semibold break-words text-neutral-900 dark:text-neutral-50">
                {exactDictionaryData.title}
              </h1>
              {exactDictionaryData.description && (
                <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">{exactDictionaryData.description}</p>
              )}
            </>
          ) : (
            <>
              <DictionaryTitle
                dictionaryId={dictionaryId}
                title={exactDictionaryData.title}
              />
              <DictionaryDescription
                dictionaryId={dictionaryId}
                description={exactDictionaryData.description}
              />
            </>
          )}
          {/* The learner's own setting, also in a locked copy */}
          <DictionaryLanguage dictionaryId={dictionaryId} language={exactDictionaryData.language} />
        </div>
      </header>
      {/* One section: practice on top, then the words it practises */}
      <FlashcardsPractice
        key={dictionaryId}
        dictionaryId={dictionaryId}
        language={exactDictionaryData.language}
        onPracticingChange={setPracticing} />
      {!practicing && (
        <>
          {entries.length > 0 && <hr className="my-4 border-neutral-200 dark:border-neutral-800" />}
          <DictionaryWords
            dictionaryId={dictionaryId}
            materialId={materialId}
            entries={entries}
            isLocked={lock.isLocked}
            startAdding={adding}
            onStarted={() => setAdding(false)}
          />
        </>
      )}
      {!isReadOnly && (
        <DictionaryDeleteModal
          materialId={materialId}
          dictionaryId={dictionaryId}
          open={open}
          setOpen={setOpen}
          onDeleted={onDeleted}
        />
      )}
    </div>
  );
};
