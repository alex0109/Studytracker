"use client";

import { FC, useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { LuBookA, LuCircleCheck } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Field, FieldInput, FieldSelect, Modal, Spinner } from "@/shared/ui";
import { useSession } from "@/shared/context";
import { useTranslation } from "@/shared/i18n";
import { translateWord } from "@/entities/ai";
import { essayKeys, IEssayCorrection, previewCorrectionWord } from "@/entities/essay";
import { useAddCorrectionWord } from "../model/useCorrectionLearning";

interface AddWordModalProps {
  correction: IEssayCorrection;
  onClose: () => void;
}

// The corrected word into a dictionary: the term and a suggested translation, both editable; a word the user
// already has anywhere is shown instead of added again
export const AddWordModal: FC<AddWordModalProps> = ({ correction, onClose }) => {
  const { t } = useTranslation();
  const { token } = useSession();
  const preview = useQuery({
    queryKey: essayKeys.wordPreview(correction.id),
    queryFn: () => previewCorrectionWord(token, correction.id),
    enabled: !!token,
  });
  const add = useAddCorrectionWord(correction.id);

  const [term, setTerm] = useState(correction.suggestion);
  const [translation, setTranslation] = useState("");
  const [dictionaryId, setDictionaryId] = useState<string>();
  const [translating, setTranslating] = useState(true);

  // The suggestion of the dictionary's own translation flow (Plus); without it the field waits for the user
  useEffect(() => {
    const controller = new AbortController();
    translateWord(token, correction.suggestion, controller.signal)
      .then((result) => {
        if (result.translation) setTranslation((current) => current || result.translation!);
      })
      .catch(() => {})
      .finally(() => setTranslating(false));
    return () => controller.abort();
  }, [correction.suggestion, token]);

  const data = preview.data;
  const existing = data?.existing;
  const canAdd = !!data && !existing && term.trim().length > 0 && translation.trim().length > 0 && !add.isPending;

  const submit = () =>
    add.mutate(
      { term: term.trim(), translation: translation.trim(), dictionaryId: dictionaryId ?? data?.dictionaries[0]?.id },
      { onSuccess: onClose },
    );

  return (
    <Modal
      open
      onClose={onClose}
      tone="success"
      icon={<LuBookA />}
      title={t("essays.learn.addWordTitle")}
      footer={
        existing ? (
          <Button size="lg" onClick={onClose}>
            {t("common.close")}
          </Button>
        ) : (
          <>
            <Button size="lg" variant="outline" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button size="lg" onClick={submit} disabled={!canAdd}>
              {add.isPending && <Spinner />} {t("essays.learn.addWord")}
            </Button>
          </>
        )
      }
    >
      {!data ? (
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      ) : existing ? (
        <div className="flex flex-col gap-2 text-sm">
          <p className="flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-400">
            <LuCircleCheck aria-hidden /> {t("essays.learn.alreadyInDictionary")}
          </p>
          <p>
            <span className="font-medium">{existing.term}</span> — {existing.translation}
          </p>
          <p className="text-neutral-500">
            {t("essays.learn.existingWhere", { dictionary: existing.dictionaryTitle, material: existing.materialTitle })}
          </p>
          <Link href={`/materials?material=${existing.materialId}`} className="self-start text-sm font-medium underline">
            {t("essays.learn.openMaterial")}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <Field label={t("essays.learn.term")}>
            <FieldInput value={term} maxLength={200} lang={data.language ?? undefined} onChange={(e) => setTerm(e.target.value)} />
          </Field>
          <Field label={t("essays.learn.translation")} hint={translating ? t("essays.learn.translating") : undefined}>
            <FieldInput value={translation} maxLength={200} onChange={(e) => setTranslation(e.target.value)} />
          </Field>
          {data.dictionaries.length > 1 && (
            <Field label={t("essays.learn.dictionary")}>
              <FieldSelect
                value={dictionaryId ?? data.dictionaries[0].id}
                onValueChange={setDictionaryId}
                options={data.dictionaries.map((x) => ({ value: x.id, label: x.title }))}
              />
            </Field>
          )}
          <p className="text-xs text-neutral-500">
            {data.createsMaterial
              ? t("essays.learn.createsMaterial", { material: data.materialTitle })
              : t("essays.learn.goesTo", { material: data.materialTitle })}
          </p>
        </div>
      )}
    </Modal>
  );
};
