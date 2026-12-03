"use client";

import { FC } from "react";
import { LuPlus } from "react-icons/lu";
import { NoteTypeEnum } from "@/entities/note";
import { Button } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { useAddChapter } from "../../model/useAddChapter";

interface AddChapterButtonProps {
  materialId: string;
  // The number the new chapter gets
  next: number;
  onAdded: (noteId: string) => void;
}

// A book is read chapter by chapter: the next one is a note of its own, opened at once
export const AddChapterButton: FC<AddChapterButtonProps> = ({ materialId, next, onAdded }) => {
  const { t } = useTranslation();
  const { addChapter, addChapterIsPending } = useAddChapter(materialId);

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={addChapterIsPending}
      onClick={() =>
        addChapter(
          { title: t("notes.chapterTitle", { number: next }), type: NoteTypeEnum.text },
          { onSuccess: (note) => onAdded(note.id) },
        )
      }
    >
      {addChapterIsPending ? <Spinner /> : <LuPlus aria-hidden />} {t("notes.addChapter")}
    </Button>
  );
};
