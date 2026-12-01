"use client";

import { FC } from "react";
import Link from "next/link";
import { LuArrowRight, LuFeather, LuFileCheck } from "react-icons/lu";
import { RichTextDocument } from "@/shared/types";
import { RichTextStatic } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { NewEssayButton } from "@/features/essay/create-essay";
import { useNoteExact } from "@/entities/note";

interface EssayNoteProps {
  materialId: string;
  noteId: string;
  textContent?: RichTextDocument;
}

// An essay note left from before the essays section. Essays are written there now: a moved one links to its essay,
// one that could not be moved is shown as it is, read-only
export const EssayNote: FC<EssayNoteProps> = ({ materialId, noteId, textContent }) => {
  const { t } = useTranslation();
  const { exactNoteData } = useNoteExact(materialId, noteId);
  const essayId = exactNoteData?.movedToEssayId;
  const content = exactNoteData?.textContent ?? textContent;

  if (essayId) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-3xl border border-orange-200 bg-orange-50/70 p-5 sm:p-6 dark:border-orange-900 dark:bg-orange-950/30">
        <p className="flex items-center gap-2 font-semibold">
          <LuFileCheck className="text-orange-600 dark:text-orange-400" aria-hidden /> {t("notes.essay.moved.title")}
        </p>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">{t("notes.essay.moved.text")}</p>
        <Link
          href={`/essays/${essayId}`}
          className="flex items-center gap-1.5 rounded-full bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
        >
          {t("notes.essay.moved.open")} <LuArrowRight aria-hidden />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-start gap-3 rounded-3xl border border-neutral-200 p-5 dark:border-neutral-800">
        <p className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
          <LuFeather aria-hidden /> {t("notes.essay.readOnly")}
        </p>
        <NewEssayButton size="sm" variant="outline" materialId={materialId} />
      </div>
      {content && <RichTextStatic content={content} />}
    </div>
  );
};
