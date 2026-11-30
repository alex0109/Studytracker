"use client";

import { FC, useState } from "react";
import { LuBookA, LuCheck, LuLayers } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { IEssayCorrection } from "@/entities/essay";
import { useMakeCorrectionCard } from "../model/useCorrectionLearning";
import { AddWordModal } from "./AddWordModal";

const WORD_CATEGORIES = ["Vocabulary", "Spelling"];

// A word mistake goes to the dictionary, any other becomes a card for the review queue. Done ones say so
export const CorrectionActions: FC<{ correction: IEssayCorrection }> = ({ correction }) => {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);
  const card = useMakeCorrectionCard(correction.id);
  const isWord = WORD_CATEGORIES.includes(correction.category);

  if (isWord) {
    return correction.dictionaryEntryId ? (
      <p className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400">
        <LuCheck aria-hidden /> {t("essays.learn.inDictionary")}
      </p>
    ) : (
      <>
        <Button variant="outline" size="sm" className="self-start" onClick={() => setAdding(true)}>
          <LuBookA aria-hidden /> {t("essays.learn.addWord")}
        </Button>
        {adding && <AddWordModal correction={correction} onClose={() => setAdding(false)} />}
      </>
    );
  }

  return correction.questionId ? (
    <p className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400">
      <LuCheck aria-hidden /> {t("essays.learn.cardMade")}
    </p>
  ) : (
    <Button variant="outline" size="sm" className="self-start" onClick={() => card.mutate()} disabled={card.isPending}>
      {card.isPending ? <Spinner /> : <LuLayers aria-hidden />} {t("essays.learn.makeCard")}
    </Button>
  );
};
