"use client";

import { FC, ReactNode, useState } from "react";
import { LuArrowLeft, LuBookA, LuChevronRight, LuCircleHelp, LuPlay } from "react-icons/lu";
import { useMaterialAll } from "@/entities/material";
import { useQuestionAll } from "@/entities/question";
import { useDictionaryAll } from "@/entities/dictionary";
import { StartAttemptModal } from "@/features/attempt/start-attempt";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { usePendingNavigation } from "@/shared/lib/use-pending-navigation";
import { cn } from "@/shared/lib";
import { Modal, Spinner } from "@/shared/ui";

// The group's one big action: study the material now. Questions open the usual start (levels, how many,
// the timer); words open the dictionary with its cards. With only one of them there is nothing to choose
export const StudyStart: FC<{ materialId: string }> = ({ materialId }) => {
  const { t } = useTranslation();
  const { navigate, isNavigating } = usePendingNavigation();
  const { materialsData } = useMaterialAll();
  const { questionsData } = useQuestionAll(materialId);
  const { dictionariesData } = useDictionaryAll(materialId);
  const [choosing, setChoosing] = useState(false);
  const [pickingDictionary, setPickingDictionary] = useState(false);
  const [startingQuestions, setStartingQuestions] = useState(false);

  const assessmentId = materialsData?.find((x) => x.id === materialId)?.assessmentId;
  const questions = questionsData?.filter((x) => x.isActive).length ?? 0;
  const dictionaries = (dictionariesData ?? [])
    .map((x) => ({ id: x.id, title: x.title, words: (x.entries ?? []).filter((entry) => !entry.isArchived).length }))
    .filter((x) => x.words > 0);
  const words = dictionaries.reduce((sum, x) => sum + x.words, 0);

  const ready = !!questionsData && !!dictionariesData && !!assessmentId;
  const hasQuestions = questions > 0;
  const hasWords = words > 0;

  const openDictionary = (dictionaryId: string) => navigate(`/materials?material=${materialId}&dictionary=${dictionaryId}`);

  const chooseWords = () => {
    if (dictionaries.length === 1) openDictionary(dictionaries[0].id);
    else setPickingDictionary(true);
  };

  const chooseQuestions = () => {
    setChoosing(false);
    setStartingQuestions(true);
  };

  const start = () => {
    if (hasQuestions && hasWords) setChoosing(true);
    else if (hasQuestions) chooseQuestions();
    else if (hasWords && dictionaries.length === 1) openDictionary(dictionaries[0].id);
    else if (hasWords) {
      setPickingDictionary(true);
      setChoosing(true);
    }
  };

  const closeChoice = () => {
    setChoosing(false);
    setPickingDictionary(false);
  };

  const empty = ready && !hasQuestions && !hasWords;

  return (
    <>
      <div className="flex flex-col items-center gap-1.5">
        <Button
          size="lg"
          disabled={!ready || empty || isNavigating}
          onClick={start}
          className="h-12 w-full max-w-sm rounded-2xl bg-emerald-600 text-base text-white shadow-sm hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {isNavigating || !ready ? <Spinner /> : <LuPlay aria-hidden />}
          {t("groups.study.button")}
        </Button>
        {empty && <p className="text-xs text-neutral-500">{t("groups.study.empty")}</p>}
      </div>

      <Modal
        open={choosing}
        onClose={closeChoice}
        size="md"
        tone="success"
        icon={<LuPlay />}
        title={t(pickingDictionary ? "groups.study.pickDictionary" : "groups.study.title")}
        description={pickingDictionary ? undefined : t("groups.study.text")}
      >
        {pickingDictionary ? (
          <div className="flex flex-col gap-2">
            {dictionaries.map((dictionary) => (
              <button
                key={dictionary.id}
                type="button"
                disabled={isNavigating}
                onClick={() => openDictionary(dictionary.id)}
                className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 px-4 py-3 text-left transition hover:border-emerald-400 hover:bg-emerald-50/60 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-emerald-950/30"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium text-neutral-900 dark:text-neutral-50">{dictionary.title}</span>
                  <span className="text-xs text-neutral-500">{t("groups.study.words", { count: dictionary.words })}</span>
                </span>
                <LuChevronRight aria-hidden className="shrink-0 text-neutral-400" />
              </button>
            ))}
            {hasQuestions && (
              <Button variant="ghost" size="sm" className="self-start" onClick={() => setPickingDictionary(false)}>
                <LuArrowLeft aria-hidden /> {t("groups.study.back")}
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {hasQuestions && (
              <Choice
                icon={<LuCircleHelp aria-hidden />}
                tone="bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                title={t("groups.study.questions")}
                count={t("groups.study.questionsCount", { count: questions })}
                text={t("groups.study.questionsText")}
                onClick={chooseQuestions}
              />
            )}
            {hasWords && (
              <Choice
                icon={<LuBookA aria-hidden />}
                tone="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                title={t("groups.study.wordsTitle")}
                count={t("groups.study.words", { count: words })}
                text={t("groups.study.wordsText")}
                onClick={chooseWords}
                busy={isNavigating}
              />
            )}
          </div>
        )}
      </Modal>

      {assessmentId && (
        <StartAttemptModal
          open={startingQuestions}
          onClose={() => setStartingQuestions(false)}
          materialId={materialId}
          assessmentId={assessmentId}
          isOpening={isNavigating}
          onStarted={(attemptId) => navigate(`/materials/${materialId}/attempt/${attemptId}`)}
        />
      )}
    </>
  );
};

interface ChoiceProps {
  icon: ReactNode;
  tone: string;
  title: string;
  count: string;
  text: string;
  onClick: () => void;
  busy?: boolean;
}

const Choice: FC<ChoiceProps> = ({ icon, tone, title, count, text, onClick, busy }) => (
  <button
    type="button"
    disabled={busy}
    onClick={onClick}
    className="flex flex-col items-center gap-2 rounded-2xl border border-neutral-200 px-4 py-5 text-center transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-sm disabled:opacity-50 dark:border-neutral-700"
  >
    <span className={cn("flex size-11 items-center justify-center rounded-2xl text-xl", tone)}>{icon}</span>
    <span className="font-semibold text-neutral-900 dark:text-neutral-50">{title}</span>
    <span className="text-sm text-neutral-700 dark:text-neutral-300">{count}</span>
    <span className="text-xs text-neutral-500">{text}</span>
  </button>
);
