"use client";

import { FC, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LuFeather, LuLibrary, LuPencilLine, LuRefreshCw, LuSparkles } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { ChoiceGroup, Field, FieldInput, FieldSelect, FieldTextArea, Modal, Spinner } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { AiFeatureEnum, AiUsageHint, getFeatureUsage, useAiUsage } from "@/entities/ai";
import { useMaterialAll } from "@/entities/material";
import {
  ESSAY_EXAMS,
  ESSAY_LANGUAGES,
  ESSAY_LEVELS,
  ESSAY_TASK_TYPES,
  EssayExam,
  EssayTaskType,
  IEssayCreate,
  IEssayPrompt,
  parseEssayFormat,
  useEssayPrompts,
} from "@/entities/essay";
import { useEssayCreate } from "../../model/useEssayCreate";
import { useEssayTopicGenerate } from "../../model/useEssayTopicGenerate";
import { readLastLanguage, writeLastLanguage } from "../../lib/last-language";

type Source = "library" | "ai" | "own";

// The language each exam is written in, as an essay language code
const EXAM_LANGUAGE: Record<EssayExam, string> = { Dtz: "de", Dtb: "de", Goethe: "de", Norskprove: "nb", Ielts: "en-GB" };
const NO_MATERIAL = "none";
const GENERAL = "general";

interface CreateEssayModalProps {
  open: boolean;
  onClose: () => void;
  // Set when the essay is started from a material: it belongs there
  materialId?: string;
}

// A topic instead of a blank page: from the library, written by AI, or the user's own. Then the editor opens
export const CreateEssayModal: FC<CreateEssayModalProps> = ({ open, onClose, materialId: presetMaterial }) => {
  const { t } = useTranslation();
  const router = useRouter();

  const [language, setLanguage] = useState<string>(() => (typeof window === "undefined" ? "de" : readLastLanguage()));
  const [level, setLevel] = useState<string>("");
  const [source, setSource] = useState<Source>("library");
  const [promptId, setPromptId] = useState<string>();
  const [taskType, setTaskType] = useState<EssayTaskType>("Essay");
  const [format, setFormat] = useState<string>(GENERAL);
  const [title, setTitle] = useState("");
  const [task, setTask] = useState("");
  const [materialId, setMaterialId] = useState<string>(presetMaterial ?? NO_MATERIAL);
  const [titleError, setTitleError] = useState<string>();

  const { essayPromptsData, essayPromptsIsPending } = useEssayPrompts(open ? language : undefined, level || undefined);
  const { materialsData } = useMaterialAll();
  const { aiUsageData } = useAiUsage();
  const { isAvailable: topicsAvailable } = getFeatureUsage(aiUsageData, AiFeatureEnum.EssayTopicGeneration);
  const { generateTopic, generatedTopic, resetTopic, generateTopicIsPending } = useEssayTopicGenerate();
  const { createEssay, createEssayIsPending } = useEssayCreate();

  // Exam formats in this language (and level, when one is chosen)
  const formats = useMemo(
    () =>
      (Object.keys(ESSAY_EXAMS) as EssayExam[])
        .filter((exam) => EXAM_LANGUAGE[exam] === language)
        .flatMap((exam) =>
          ESSAY_EXAMS[exam].levels
            .filter((examLevel) => !level || examLevel === level)
            .flatMap((examLevel) =>
              ESSAY_EXAMS[exam].kinds.map((kind) => ({
                value: `${exam}/${examLevel}/${kind}`,
                label: `${ESSAY_EXAMS[exam].short} ${examLevel} · ${t(`essays.kinds.${kind}`)}`,
              })),
            ),
        ),
    [language, level, t],
  );

  // General topics first, then each exam format
  const groups = useMemo(() => {
    const byFormat = new Map<string, IEssayPrompt[]>();
    for (const prompt of essayPromptsData ?? []) {
      const key = prompt.format ?? GENERAL;
      byFormat.set(key, [...(byFormat.get(key) ?? []), prompt]);
    }
    return [...byFormat.entries()].sort(([a], [b]) => (a === GENERAL ? -1 : b === GENERAL ? 1 : a.localeCompare(b)));
  }, [essayPromptsData]);

  const changeLanguage = (value: string) => {
    setLanguage(value);
    setPromptId(undefined);
    setFormat(GENERAL);
    resetTopic();
  };

  const changeLevel = (value: string) => {
    setLevel(value === "any" ? "" : value);
    setPromptId(undefined);
    setFormat(GENERAL);
    resetTopic();
  };

  const groupLabel = (key: string) => {
    if (key === GENERAL) return t("essays.create.general");
    const parsed = parseEssayFormat(key);
    return parsed ? `${ESSAY_EXAMS[parsed.exam].name} ${parsed.level} · ${t(`essays.kinds.${parsed.kind}`)}` : key;
  };

  const generate = () =>
    generateTopic({
      language,
      level: level || (format === GENERAL ? "B1" : undefined),
      taskType,
      format: format === GENERAL ? undefined : format,
    });

  const canStart =
    (source === "library" && !!promptId) || (source === "ai" && !!generatedTopic) || source === "own";

  const start = () => {
    const material = materialId === NO_MATERIAL ? undefined : materialId;
    let body: IEssayCreate;

    if (source === "library") {
      body = { promptId, materialId: material };
    } else if (source === "ai" && generatedTopic) {
      body = {
        title: generatedTopic.title,
        task: generatedTopic.task,
        language: generatedTopic.language,
        level: generatedTopic.level ?? undefined,
        taskType: generatedTopic.taskType,
        format: generatedTopic.format ?? undefined,
        minWords: generatedTopic.minWords,
        maxWords: generatedTopic.maxWords,
        timeLimitMinutes: generatedTopic.timeLimitMinutes,
        materialId: material,
      };
    } else {
      if (!title.trim()) {
        setTitleError(t("common.required"));
        return;
      }
      body = {
        title: title.trim(),
        task: task.trim() || undefined,
        language,
        level: level || undefined,
        taskType,
        materialId: material,
      };
    }

    createEssay(body, {
      onSuccess: (essay) => {
        writeLastLanguage(essay.language ?? language);
        onClose();
        router.push(`/essays/${essay.id}`);
      },
    });
  };

  const sources: { value: Source; label: string; icon: typeof LuLibrary }[] = [
    { value: "library", label: t("essays.create.sources.library"), icon: LuLibrary },
    { value: "ai", label: t("essays.create.sources.ai"), icon: LuSparkles },
    { value: "own", label: t("essays.create.sources.own"), icon: LuPencilLine },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      tone="warning"
      icon={<LuFeather />}
      title={t("essays.create.title")}
      description={t("essays.create.text")}
      footer={
        <>
          <Button size="lg" variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button size="lg" onClick={start} disabled={!canStart || createEssayIsPending}>
            {createEssayIsPending && <Spinner />}
            {t("essays.create.start")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("essays.fields.language")}>
            <FieldSelect
              value={language}
              onValueChange={changeLanguage}
              options={ESSAY_LANGUAGES.map((code) => ({ value: code, label: t(`essays.languages.${code}`) }))}
            />
          </Field>
          <Field label={t("essays.fields.level")}>
            <FieldSelect
              value={level || "any"}
              onValueChange={changeLevel}
              options={[
                { value: "any", label: t("essays.create.anyLevel") },
                ...ESSAY_LEVELS.map((code) => ({ value: code, label: code })),
              ]}
            />
          </Field>
        </div>

        {/* Three ways to a topic; one row of tabs, nothing hidden behind menus */}
        <div role="tablist" aria-label={t("essays.create.sourceLabel")} className="grid grid-cols-3 gap-1 rounded-2xl bg-neutral-100 p-1 dark:bg-neutral-800">
          {sources.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={source === value}
              onClick={() => setSource(value)}
              className={cn(
                "flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-center text-sm font-medium leading-tight transition [overflow-wrap:anywhere] sm:flex-row sm:gap-1.5",
                source === value
                  ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-950 dark:text-white"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white",
              )}
            >
              <Icon aria-hidden className="shrink-0" /> <span>{label}</span>
            </button>
          ))}
        </div>

        {source === "library" && (
          <div role="tabpanel" className="flex max-h-[40vh] flex-col gap-4 overflow-y-auto pr-1">
            {essayPromptsIsPending ? (
              <div className="flex justify-center py-6">
                <Spinner />
              </div>
            ) : groups.length === 0 ? (
              <p className="py-4 text-center text-sm text-neutral-500">{t("essays.create.noTopics")}</p>
            ) : (
              groups.map(([key, prompts]) => (
                <section key={key} className="flex flex-col gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    {groupLabel(key)}
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {prompts.map((prompt) => (
                      <li key={prompt.id}>
                        <button
                          type="button"
                          aria-pressed={promptId === prompt.id}
                          onClick={() => setPromptId(prompt.id)}
                          className={cn(
                            "flex w-full flex-col gap-1 rounded-2xl border p-3 text-left transition",
                            promptId === prompt.id
                              ? "border-orange-400 bg-orange-50 dark:border-orange-700 dark:bg-orange-950/40"
                              : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700",
                          )}
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="font-medium" lang={prompt.language}>
                              {prompt.title}
                            </span>
                            <span className="shrink-0 text-xs text-neutral-500">
                              {[prompt.level, prompt.minWords ? t("essays.create.minWords", { count: prompt.minWords }) : null]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </span>
                          <span className="line-clamp-2 whitespace-pre-line text-sm text-neutral-600 dark:text-neutral-400" lang={prompt.language}>
                            {prompt.text}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            )}
          </div>
        )}

        {source === "ai" && (
          <div role="tabpanel" className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label={t("essays.fields.taskType")}>
                <FieldSelect
                  value={taskType}
                  onValueChange={(value) => setTaskType(value as EssayTaskType)}
                  options={ESSAY_TASK_TYPES.map((type) => ({ value: type, label: t(`essays.taskTypes.${type}`) }))}
                />
              </Field>
              <Field label={t("essays.fields.exam")}>
                <FieldSelect
                  value={format}
                  onValueChange={setFormat}
                  options={[{ value: GENERAL, label: t("essays.create.noExam") }, ...formats]}
                />
              </Field>
            </div>
            {generatedTopic ? (
              <div className="flex flex-col gap-2 rounded-2xl border border-violet-200 bg-violet-50/60 p-4 dark:border-violet-900 dark:bg-violet-950/30">
                <p className="font-medium" lang={generatedTopic.language}>
                  {generatedTopic.title}
                </p>
                <p className="whitespace-pre-line text-sm text-neutral-700 dark:text-neutral-300" lang={generatedTopic.language}>
                  {generatedTopic.task}
                </p>
                <Button variant="outline" size="sm" className="self-start" onClick={generate} disabled={generateTopicIsPending || !topicsAvailable}>
                  {generateTopicIsPending ? <Spinner /> : <LuRefreshCw aria-hidden />} {t("essays.create.anotherTopic")}
                </Button>
              </div>
            ) : (
              <Button
                size="lg"
                onClick={generate}
                disabled={generateTopicIsPending || !topicsAvailable}
                className="bg-violet-700 text-white hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500"
              >
                {generateTopicIsPending ? <Spinner /> : <LuSparkles aria-hidden />} {t("essays.create.generate")}
              </Button>
            )}
            <AiUsageHint feature={AiFeatureEnum.EssayTopicGeneration} enabled={open} className="justify-center" />
          </div>
        )}

        {source === "own" && (
          <div role="tabpanel" className="flex flex-col gap-3">
            <Field label={t("essays.fields.title")} required error={titleError}>
              <FieldInput
                value={title}
                maxLength={200}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setTitleError(undefined);
                }}
              />
            </Field>
            <Field label={t("essays.fields.task")} hint={t("essays.create.taskHint")}>
              <FieldTextArea value={task} maxLength={2000} rows={3} onChange={(event) => setTask(event.target.value)} />
            </Field>
            <ChoiceGroup
              label={t("essays.fields.taskType")}
              value={taskType}
              onChange={setTaskType}
              options={ESSAY_TASK_TYPES.map((type) => ({ value: type, label: t(`essays.taskTypes.${type}`) }))}
            />
          </div>
        )}

        {!presetMaterial && (materialsData?.length ?? 0) > 0 && (
          <Field label={t("essays.fields.material")} hint={t("essays.create.materialHint")}>
            <FieldSelect
              value={materialId}
              onValueChange={setMaterialId}
              options={[
                { value: NO_MATERIAL, label: t("essays.create.noMaterial") },
                ...(materialsData ?? []).map((material) => ({ value: material.id, label: material.title })),
              ]}
            />
          </Field>
        )}
      </div>
    </Modal>
  );
};
