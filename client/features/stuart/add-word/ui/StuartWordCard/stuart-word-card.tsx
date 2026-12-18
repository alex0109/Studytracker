"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { LuBookPlus, LuCheck } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useSession } from "@/shared/context";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { useMaterialAll } from "@/entities/material";
import { dictionaryKeys, useDictionaryAll } from "@/entities/dictionary";
import { addStuartWord } from "@/entities/stuart";

const NEW_DICTIONARY = "new";

interface StuartWordCardProps {
  conversationId: string;
  proposalId: string;
  word: string;
  translation: string;
  // The material picked in the chat, chosen here first
  materialId: string | null;
}

type Result =
  | { kind: "added" | "already"; dictionary: string }
  | { kind: "gone" | "failed" };

const field =
  "min-w-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900 max-sm:py-2.5 max-sm:text-base";

// A word Stuart suggested: nothing is saved until the user picks a dictionary and presses add. Both words can
// be corrected first; a material without a dictionary gets one named "Words"
export const StuartWordCard: FC<StuartWordCardProps> = ({
  conversationId,
  proposalId,
  word,
  translation,
  materialId,
}) => {
  const { t } = useTranslation();
  const { token } = useSession();
  const queryClient = useQueryClient();
  const { materialsData, materialsIsPending } = useMaterialAll();

  const [term, setTerm] = useState(word);
  const [meaning, setMeaning] = useState(translation);
  const [pickedMaterial, setPickedMaterial] = useState<string | null>(null);
  const [pickedDictionary, setPickedDictionary] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const materials = materialsData ?? [];
  const material =
    pickedMaterial ??
    (materials.some((m) => m.id === materialId)
      ? materialId
      : materials[0]?.id) ??
    "";
  const { dictionariesData } = useDictionaryAll(material, !!material);
  const dictionaries = dictionariesData ?? [];
  const dictionary = pickedDictionary ?? dictionaries[0]?.id ?? NEW_DICTIONARY;
  const done =
    result?.kind === "added" ||
    result?.kind === "already" ||
    result?.kind === "gone";

  const add = async () => {
    if (!material || saving) return;
    setSaving(true);
    try {
      const added = await addStuartWord(token, conversationId, proposalId, {
        materialId: material,
        dictionaryId: dictionary === NEW_DICTIONARY ? null : dictionary,
        word: term.trim(),
        translation: meaning.trim(),
      });
      setResult({
        kind: added.already ? "already" : "added",
        dictionary: added.dictionaryTitle,
      });
      queryClient.invalidateQueries({
        queryKey: dictionaryKeys.list(material),
      });
      queryClient.invalidateQueries({ queryKey: dictionaryKeys.details() });
    } catch (error) {
      // The conversation is gone (expired or closed): the card went with it
      setResult({
        kind:
          isAxiosError(error) && error.response?.status === 404
            ? "gone"
            : "failed",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label={t("stuart.word.title")}
      className="flex w-full max-w-md flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/30"
    >
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
        <LuBookPlus aria-hidden />
        {t("stuart.word.title")}
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          aria-label={t("stuart.word.word")}
          value={term}
          maxLength={100}
          disabled={done}
          onChange={(event) => setTerm(event.target.value)}
          className={cn(field, "font-semibold")}
        />
        <input
          aria-label={t("stuart.word.translation")}
          value={meaning}
          maxLength={200}
          disabled={done}
          onChange={(event) => setMeaning(event.target.value)}
          className={field}
        />
      </div>

      {!materialsIsPending && materials.length === 0 ? (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-neutral-600 dark:text-neutral-300">
          {t("stuart.word.noMaterial")}
          <Link
            href="/materials"
            className="font-medium text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
          >
            {t("stuart.word.createMaterial")}
          </Link>
        </p>
      ) : (
        !done && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <select
              aria-label={t("stuart.chat.material")}
              value={material}
              onChange={(event) => {
                setPickedMaterial(event.target.value);
                setPickedDictionary(null);
              }}
              className={field}
            >
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
            <select
              aria-label={t("stuart.word.dictionary")}
              value={dictionary}
              onChange={(event) => setPickedDictionary(event.target.value)}
              className={field}
            >
              {dictionaries.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
              {dictionaries.length === 0 && (
                <option value={NEW_DICTIONARY}>
                  {t("stuart.word.newDictionary")}
                </option>
              )}
            </select>
          </div>
        )
      )}

      <div aria-live="polite" className="flex flex-wrap items-center gap-3">
        {!done && materials.length > 0 && (
          <Button
            size="sm"
            onClick={add}
            disabled={saving || !term.trim() || !meaning.trim()}
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            {saving ? t("stuart.word.adding") : t("stuart.word.add")}
          </Button>
        )}
        {result && (
          <p
            className={cn(
              "flex items-center gap-1.5 text-sm",
              result.kind === "added" || result.kind === "already"
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-neutral-600 dark:text-neutral-300",
            )}
          >
            {(result.kind === "added" || result.kind === "already") && (
              <LuCheck aria-hidden />
            )}
            {result.kind === "added" || result.kind === "already"
              ? t(`stuart.word.${result.kind}`, {
                  dictionary: result.dictionary,
                })
              : t(`stuart.word.${result.kind}`)}
          </p>
        )}
      </div>
    </section>
  );
};
