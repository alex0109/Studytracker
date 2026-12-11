"use client";

import { FC, FormEvent, useState } from "react";
import { LuSparkles } from "react-icons/lu";
import {
  AiLoader,
  ChoiceGroup,
  Field,
  FieldInput,
  FieldTextArea,
  ModalFooter,
  Nightingale,
  NightingalePose,
  useAiWait,
} from "@/shared/ui";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { AiFeatureEnum, AiUsageHint, getFeatureUsage, useAiUsage } from "@/entities/ai";
import { IClarifyingQuestion, ICreatedMaterial, IMaterialGenerateAnswer } from "@/entities/material";
import { useMaterialGenerate } from "../../hooks/useMaterialGenerate";

// The server's limits
const MIN_REQUEST = 3;
const MAX_REQUEST = 1000;
const MAX_ANSWER = 300;

interface GenerateMaterialProps {
  // The dialog's footer submits it through form={id}
  id: string;
  // Owned by the dialog, so it can't be closed while the AI writes
  wait: ReturnType<typeof useAiWait>;
  onBack: () => void;
  onCreated: (created: ICreatedMaterial) => void;
}

// "What should it be about?", then maybe a few questions of the AI (tap an option or write an answer),
// then the material is written: notes, questions and a dictionary
export const GenerateMaterial: FC<GenerateMaterialProps> = ({ id, wait, onBack, onCreated }) => {
  const { t, i18n } = useTranslation();
  const [request, setRequest] = useState("");
  const [questions, setQuestions] = useState<IClarifyingQuestion[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  // One id for this material, its round of questions and retries: a lost answer can't make a second one
  const [requestId] = useState(() => crypto.randomUUID());
  const { generateMaterial, showNewMaterial } = useMaterialGenerate();
  const { aiUsageData } = useAiUsage();
  const { isAvailable } = getFeatureUsage(aiUsageData, AiFeatureEnum.MaterialGeneration);

  const examples = t("materials.generate.examples", { returnObjects: true }) as string[];
  const text = request.trim();
  const asking = questions.length > 0;

  const send = (answered: IMaterialGenerateAnswer[], skipQuestions: boolean) =>
    wait.run(
      () => generateMaterial({ request: text, answers: answered, skipQuestions, requestId, locale: i18n.language }),
      ({ material, questions: asked }) => {
        if (material) {
          showNewMaterial();
          onCreated({
            materialId: material.id,
            firstScreen: material.firstScreen,
            noteId: material.startNoteId,
            dictionaryId: material.startDictionaryId,
          });
        } else if (asked?.length) {
          setQuestions(asked);
          setAnswers(asked.map(() => ""));
        }
      },
    );

  const answer = (index: number, value: string) =>
    setAnswers((current) => current.map((item, at) => (at === index ? value : item)));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (asking) {
      // Unanswered ones are left out; after one round the AI writes with what it has
      const answered = questions
        .map((question, index) => ({ question: question.text, answer: answers[index].trim() }))
        .filter((item) => item.answer);
      send(answered, true);
    } else if (text.length >= MIN_REQUEST) {
      send([], false);
    }
  };

  if (wait.waiting) {
    return (
      <AiLoader
        loading={wait.loading}
        onDone={wait.onDone}
        label={t(asking ? "materials.generate.writing" : "materials.generate.thinking")}
        hint={t("materials.generate.waitHint")}
        mascot={<Nightingale pose={NightingalePose.TYPING} fps={5} scale={2} />}
      />
    );
  }

  return (
    <form id={id} onSubmit={submit} className="flex flex-col gap-4 pb-1" noValidate>
      {asking ? (
        <>
          <div className="flex items-end gap-3 rounded-2xl bg-violet-50 p-3 dark:bg-violet-950/30">
            <Nightingale pose={NightingalePose.QUESTION} scale={2} />
            <p className="text-sm text-pretty text-violet-900 dark:text-violet-200">{t("materials.generate.questionsIntro")}</p>
          </div>

          {questions.map((question, index) => {
            const picked = question.options.includes(answers[index]);
            return question.options.length > 0 ? (
              <div key={index} className="flex flex-col gap-2">
                <ChoiceGroup
                  label={question.text}
                  value={picked ? answers[index] : null}
                  onChange={(value) => answer(index, value ?? "")}
                  options={question.options.map((option) => ({ value: option, label: option }))}
                />
                {/* Typing here replaces the option: one answer per question */}
                <FieldInput
                  aria-label={`${question.text} ${t("materials.generate.ownAnswer")}`}
                  placeholder={t("materials.generate.ownAnswer")}
                  value={picked ? "" : answers[index]}
                  maxLength={MAX_ANSWER}
                  onChange={(event) => answer(index, event.target.value)}
                />
              </div>
            ) : (
              <Field key={index} label={question.text}>
                <FieldInput
                  placeholder={t("materials.generate.answer")}
                  value={answers[index]}
                  maxLength={MAX_ANSWER}
                  onChange={(event) => answer(index, event.target.value)}
                />
              </Field>
            );
          })}
        </>
      ) : (
        <>
          <Field
            label={t("materials.generate.about")}
            aside={request.length > MAX_REQUEST * 0.8 ? `${request.length}/${MAX_REQUEST}` : undefined}
            hint={t("materials.generate.aboutHint")}
          >
            <FieldTextArea
              autoFocus
              value={request}
              maxLength={MAX_REQUEST}
              placeholder={t("materials.generate.placeholder")}
              onChange={(event) => setRequest(event.target.value)}
              onKeyDown={(event) => {
                // Cmd/Ctrl+Enter sends, a plain Enter is a new line
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) event.currentTarget.form?.requestSubmit();
              }}
            />
          </Field>

          <div className="flex flex-col gap-2">
            <span className="text-xs text-neutral-500 dark:text-neutral-400">{t("materials.generate.examplesLabel")}</span>
            <div className="flex flex-wrap gap-2">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setRequest(example)}
                  className="rounded-full border border-neutral-200 px-3 py-1.5 text-left text-sm text-neutral-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-500/15 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-violet-800 dark:hover:bg-violet-950/40 dark:hover:text-violet-200"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <AiUsageHint feature={AiFeatureEnum.MaterialGeneration} className="justify-center" />
        </>
      )}

      <ModalFooter>
        <Button size="lg" variant="outline" type="button" onClick={asking ? () => send([], true) : onBack}>
          {asking ? t("materials.generate.skip") : t("common.back")}
        </Button>
        <Button
          size="lg"
          type="submit"
          form={id}
          disabled={!isAvailable || (!asking && text.length < MIN_REQUEST)}
          className="bg-violet-700 text-white hover:bg-violet-800"
        >
          <LuSparkles aria-hidden /> {t(asking ? "materials.generate.create" : "ai.generate")}
        </Button>
      </ModalFooter>
    </form>
  );
};
