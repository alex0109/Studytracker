"use client";

import { FC, ReactNode, useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { LuChevronDown, LuLoaderCircle, LuSparkles } from "react-icons/lu";
import { Field, FieldInput, FieldSelect, FieldTextArea } from "@/shared/ui";
import { IDictionaryEntryForm, PartOfSpeechEnum } from "../../model";
import { partOfSpeechOptions } from "../../lib";
import { useTranslation } from "react-i18next";

interface DictionaryEntryFormProps {
  // The dialog's footer submits it through form={id}
  id: string;
  defaultValues?: IDictionaryEntryForm;
  onSubmit: (values: IDictionaryEntryForm) => void;
  // Auto-translation: suggests a translation while the word is typed; null when there is none
  suggestTranslation?: (term: string, signal: AbortSignal) => Promise<string | null>;
  // Shown under the translation field, e.g. that auto-translation is part of Plus
  translationHint?: ReactNode;
}

// Typing pauses this long before a word is sent for translation
const SUGGEST_DELAY_MS = 700;

// What a word needs first is on top, the rest waits under "More details": nine equal fields
// in a grid made the word itself hard to find
export const DictionaryEntryForm: FC<DictionaryEntryFormProps> = ({ id, defaultValues, onSubmit, suggestTranslation, translationHint }) => {
  const { t } = useTranslation();
  const {
    register,
    control,
    formState: { errors },
    handleSubmit,
    setValue,
    getValues,
  } = useForm<IDictionaryEntryForm>({ defaultValues });
  const isNoun = useWatch({ control, name: "partOfSpeech" }) === PartOfSpeechEnum.Noun;
  const term = useWatch({ control, name: "term" }) ?? "";
  const translation = useWatch({ control, name: "translation" }) ?? "";

  // The last suggestion put into the field: replaced while the word changes, never what the user typed
  const suggested = useRef("");
  // The same value for rendering: refs aren't read while rendering
  const [shownSuggestion, setShownSuggestion] = useState("");
  const [suggesting, setSuggesting] = useState(false);
  const isSuggested = !!shownSuggestion && translation === shownSuggestion;

  useEffect(() => {
    const word = term.trim();
    const current = getValues("translation") ?? "";
    // Only an empty field or one still holding a suggestion is filled
    if (!suggestTranslation || !word || (current && current !== suggested.current)) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSuggesting(true);
      const result = await suggestTranslation(word, controller.signal);
      setSuggesting(false);
      if (controller.signal.aborted || !result) return;

      const now = getValues("translation") ?? "";
      if (now && now !== suggested.current) return;
      suggested.current = result;
      setShownSuggestion(result);
      setValue("translation", result, { shouldValidate: true });
    }, SUGGEST_DELAY_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, suggestTranslation, getValues, setValue]);

  const translationField = register("translation", {
    required: t("common.required"),
    validate: (value?: string) => !!value?.trim() || t("common.required"),
  });

  // "Article" is no longer offered, but a word saved with it still shows it
  const partsOfSpeech =
    defaultValues?.partOfSpeech === PartOfSpeechEnum.Article
      ? [...partOfSpeechOptions, PartOfSpeechEnum.Article]
      : partOfSpeechOptions;

  const required = {
    required: t("common.required"),
    validate: (value?: string) => !!value?.trim() || t("common.required"),
  };

  // Editing a word that already has them: the details are open, nothing is hidden
  const hasDetails = !!(defaultValues?.grammarInfo || defaultValues?.synonyms || defaultValues?.alternatives || defaultValues?.note);

  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("dictionary.form.term")} required error={errors.term?.message}>
          <FieldInput maxLength={200} aria-invalid={!!errors.term} {...register("term", required)} />
        </Field>
        <Field label={t("dictionary.form.translation")} required error={errors.translation?.message}>
          <div className="relative">
            <FieldInput
              maxLength={200}
              aria-invalid={!!errors.translation}
              {...translationField}
              // A suggestion is selected on focus: typing replaces it, Delete clears it, leaving keeps it
              onFocus={(event) => {
                if (isSuggested) event.currentTarget.select();
              }}
              className={isSuggested ? "pr-9" : undefined}
            />
            {(suggesting || isSuggested) && (
              <span
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-violet-500"
                title={t("dictionary.form.autoTranslated")}
              >
                {suggesting ? <LuLoaderCircle aria-hidden className="animate-spin" /> : <LuSparkles aria-hidden />}
              </span>
            )}
          </div>
          {isSuggested && <span className="text-xs text-violet-600 dark:text-violet-400">{t("dictionary.form.autoTranslated")}</span>}
          {translationHint}
        </Field>
        <Field label={t("dictionary.form.transcription")}>
          <FieldInput
            maxLength={200}
            placeholder={t("dictionary.form.transcriptionPlaceholder")}
            {...register("transcription")}
          />
        </Field>
        <Field label={t("dictionary.form.partOfSpeech")}>
          <Controller
            control={control}
            name="partOfSpeech"
            render={({ field }) => (
              <FieldSelect
                value={field.value ?? ""}
                onValueChange={field.onChange}
                options={[
                  { value: "", label: t("dictionary.form.partOfSpeechNone") },
                  ...partsOfSpeech.map((option) => ({
                    value: option,
                    label: t(`dictionary.partOfSpeech.${option}`),
                  })),
                ]}
              />
            )}
          />
        </Field>
        {isNoun && (
          <Field label={t("dictionary.form.article")} hint={t("dictionary.form.articleHint")}>
            <FieldInput
              maxLength={20}
              placeholder={t("dictionary.form.articlePlaceholder")}
              autoComplete="off"
              {...register("article")}
            />
          </Field>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("dictionary.form.example")}>
          <FieldInput maxLength={500} {...register("example")} />
        </Field>
        <Field label={t("dictionary.form.exampleTranslation")}>
          <FieldInput maxLength={500} {...register("exampleTranslation")} />
        </Field>
      </div>

      <details
        open={hasDetails}
        className="group rounded-2xl border border-neutral-200 dark:border-neutral-800 [&>summary::-webkit-details-marker]:hidden"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl px-4 py-3 text-sm select-none hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
          <span className="font-medium text-neutral-700 dark:text-neutral-300">{t("dictionary.form.more")}</span>
          <span className="truncate text-neutral-400">{t("dictionary.form.moreHint")}</span>
          <LuChevronDown aria-hidden className="ml-auto size-4 shrink-0 text-neutral-400 transition group-open:rotate-180" />
        </summary>
        <div className="grid gap-4 px-4 pt-1 pb-4 sm:grid-cols-2">
          <Field label={t("dictionary.form.grammar")} hint={t("dictionary.form.grammarHint")}>
            <FieldInput maxLength={300} {...register("grammarInfo")} />
          </Field>
          <Field label={t("dictionary.form.synonyms")} hint={t("dictionary.form.synonymsHint")}>
            <FieldInput {...register("synonyms")} />
          </Field>
          <Field label={t("dictionary.form.alternatives")} hint={t("dictionary.form.alternativesHint")}>
            <FieldInput maxLength={1000} {...register("alternatives")} />
          </Field>
          <Field label={t("dictionary.form.note")} className="sm:col-span-2">
            <FieldTextArea maxLength={1000} rows={3} {...register("note")} />
          </Field>
        </div>
      </details>
    </form>
  );
};
