"use client";

import { FC, useId, useState } from "react";
import { isAxiosError } from "axios";
import { useMutation } from "@tanstack/react-query";
import { LuPenLine } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useSession } from "@/shared/context";
import { useTranslation } from "@/shared/i18n";
import { logExceptionError } from "@/shared/lib";
import { isAiDenialHandled } from "@/entities/ai";
import {
  ILevelTestWritingTask,
  ILevelWritingResult,
  LevelScale,
  submitLevelWriting,
} from "@/entities/level-test";

interface LevelWritingProps {
  attemptId: string;
  language: string;
  task: ILevelTestWritingTask;
  writing?: ILevelWritingResult | null;
  onChecked: (writing: ILevelWritingResult) => void;
}

// The server's bounds; the task's own range is a suggestion
const MIN_WORDS = 20;
const MAX_WORDS = 400;

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

// The optional writing part: a short text on a task of the learner's level, judged by AI on its own scale
export const LevelWriting: FC<LevelWritingProps> = ({ attemptId, language, task, writing, onChecked }) => {
  const { t } = useTranslation();
  const { token, user } = useSession();
  const fieldId = useId();
  const [text, setText] = useState("");
  const [writingAgain, setWritingAgain] = useState(false);
  const words = countWords(text);

  const check = useMutation({
    mutationFn: () => submitLevelWriting(token, attemptId, text.trim()),
    onSuccess: (result) => {
      setWritingAgain(false);
      setText("");
      onChecked(result);
    },
    onError: (error) => {
      if (!isAxiosError(error) || (error.response?.status ?? 500) >= 500)
        logExceptionError(error, { section: "level-test (writing)", userID: user?.id });
    },
  });

  const errorText = (() => {
    const error = check.error;
    if (!error || isAiDenialHandled(error)) return null;
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status === 402) return t("levelTest.writing.noChecks");
    if (status === 422) return t("levelTest.writing.wrongLanguage");
    if (status === 400) return t("levelTest.writing.length", { min: MIN_WORDS, max: MAX_WORDS });
    if (status === 429) return t("levelTest.writing.tooOften");
    return t("levelTest.writing.failed");
  })();

  if (writing && !writingAgain) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-3xl font-semibold text-sky-700 tabular-nums dark:text-sky-400">{writing.level}</span>
          {writing.closerTo && (
            <span className="text-neutral-600 dark:text-neutral-300">
              {t("levelTest.result.closer", { level: writing.closerTo })}
            </span>
          )}
        </div>
        <LevelScale level={writing.level} closerTo={writing.closerTo} size="sm" />
        <p className="text-neutral-700 dark:text-neutral-200">{writing.comment}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {writing.strengths.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <h4 className="text-sm! font-semibold! text-emerald-700 dark:text-emerald-400">
                {t("levelTest.writing.strengths")}
              </h4>
              <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-neutral-700 dark:text-neutral-200">
                {writing.strengths.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          )}
          {writing.improvements.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <h4 className="text-sm! font-semibold! text-amber-700 dark:text-amber-400">
                {t("levelTest.writing.improvements")}
              </h4>
              <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-neutral-700 dark:text-neutral-200">
                {writing.improvements.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <Button variant="outline" className="self-start" onClick={() => setWritingAgain(true)}>
          <LuPenLine aria-hidden /> {t("levelTest.writing.again")}
        </Button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (words >= MIN_WORDS && words <= MAX_WORDS && !check.isPending) check.mutate();
      }}
    >
      <label htmlFor={fieldId} className="flex flex-col gap-1">
        <span className="text-sm text-neutral-500">
          {t("levelTest.writing.task", { level: task.level, min: task.minWords, max: task.maxWords })}
        </span>
        <span lang={language} className="text-[16px] font-medium text-neutral-900 dark:text-neutral-50">
          {task.task}
        </span>
      </label>
      <textarea
        id={fieldId}
        lang={language}
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={8}
        maxLength={3000}
        disabled={check.isPending}
        spellCheck={false}
        className="min-h-40 w-full resize-y rounded-2xl border border-neutral-200 bg-white p-4 text-[16px] leading-relaxed outline-none focus-visible:border-sky-500 focus-visible:ring-4 focus-visible:ring-sky-400/20 dark:border-neutral-700 dark:bg-neutral-900"
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span
          aria-live="polite"
          className={words > 0 && (words < MIN_WORDS || words > MAX_WORDS) ? "text-sm text-amber-700" : "text-sm text-neutral-500"}
        >
          {t("levelTest.writing.words", { count: words })}
        </span>
        <div className="flex gap-2">
          {writing && (
            <Button type="button" variant="ghost" onClick={() => setWritingAgain(false)} disabled={check.isPending}>
              {t("common.cancel")}
            </Button>
          )}
          <Button
            type="submit"
            className="bg-sky-600 text-white hover:bg-sky-700"
            disabled={words < MIN_WORDS || words > MAX_WORDS || check.isPending}
          >
            {check.isPending ? <Spinner /> : <LuPenLine aria-hidden />} {t("levelTest.writing.check")}
          </Button>
        </div>
      </div>
      {check.isPending && <p className="text-sm text-neutral-500">{t("levelTest.writing.checking")}</p>}
      {errorText && (
        <p role="alert" className="text-sm text-red-600">
          {errorText}
        </p>
      )}
    </form>
  );
};
