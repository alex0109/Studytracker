"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button, Skeleton } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useSession } from "@/shared/context";
import { useTranslation } from "@/shared/i18n";
import { logExceptionError } from "@/shared/lib";
import { FlashcardSessionModeEnum, IFlashcardSessionResponse, startFlashcardSession } from "@/entities/flashcard";
import { getAllDictionaries } from "@/entities/dictionary";
import { getMaterial } from "@/entities/material";
import { startAttempt } from "@/entities/attempt";
import { ILibraryItemSummary } from "@/entities/library";
import { IOnboardingAnswers, IOnboardingSetupResult, OnboardingSubjectEnum, useOnboarding } from "@/entities/onboarding";
import { OnboardingQuestions, questionSteps, useOnboardingActions } from "@/features/onboarding/questionnaire";
import { FlashcardsDeck } from "@/features/dictionary/practice-dictionary";
import { OnboardingSetup } from "./onboarding-setup";

type Phase = "questions" | "setup" | "session" | "celebrate";

// A first session is short: a few cards or questions, then a small celebration
const FIRST_SESSION = 5;

// Where a material just made opens: its first note or dictionary, otherwise the material itself
const materialHref = (result: IOnboardingSetupResult) => {
  const params = new URLSearchParams({ material: result.materialId });
  if (result.startNoteId) params.set("note", result.startNoteId);
  if (result.startDictionaryId) params.set("dictionary", result.startDictionaryId);
  return `/materials?${params.toString()}`;
};

// "Set Studytracker up for you": a few questions, a first material, a first short session, then Today
export const OnboardingFlow: FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { token, user } = useSession();
  const { onboardingData, onboardingIsPending } = useOnboarding();
  const { markOnboarding, markIsPending } = useOnboardingActions();
  const [answers, setAnswers] = useState<IOnboardingAnswers>();
  const [phase, setPhase] = useState<Phase>();
  const [session, setSession] = useState<IFlashcardSessionResponse>();
  const [starting, setStarting] = useState(false);

  if (onboardingIsPending) {
    return (
      <div className="flex w-full max-w-2xl flex-col gap-4">
        <Skeleton className="h-10 w-2/3 self-center" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  if (!onboardingData?.enabled) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-neutral-500">{t("onboarding.unavailable")}</p>
        <Button asChild>
          <Link href="/app">{t("onboarding.toToday")}</Link>
        </Button>
      </div>
    );
  }

  const current = answers ?? onboardingData;
  const isLanguage = current.subject === OnboardingSubjectEnum.Language;
  const questionCount = questionSteps(isLanguage).length;
  // Saved answers go on where they stopped: past the questions, the setup step is next
  const shown: Phase = phase ?? ((onboardingData.step ?? 0) >= questionCount && current.subject ? "setup" : "questions");

  const finish = async (mark: "complete" | "skip", to = "/app") => {
    try {
      await markOnboarding(mark);
    } finally {
      router.push(to);
    }
  };

  // A library material starts with a few of its words, or else a few of its questions
  const startFirstSession = async (result: IOnboardingSetupResult, item?: ILibraryItemSummary) => {
    setStarting(true);
    try {
      if (item && item.wordsCount > 0) {
        const dictionaries = await getAllDictionaries(token, result.materialId);
        const withWords = dictionaries.find((dictionary) => (dictionary.entries?.length ?? 0) > 0);
        if (withWords) {
          setSession(
            await startFlashcardSession(token, withWords.id, { mode: FlashcardSessionModeEnum.All, limit: FIRST_SESSION }),
          );
          setPhase("session");
          return;
        }
      }

      if (item && item.questionsCount > 0) {
        const material = await getMaterial(token, result.materialId);
        const attemptId = await startAttempt(token, material.assessmentId, false, FIRST_SESSION);
        await finish("complete", `/materials/${result.materialId}/attempt/${attemptId}`);
        return;
      }
    } catch (error) {
      // The material is there; the session can wait for the material's page
      logExceptionError(error, { section: "onboarding (first session)", userID: user?.id });
    } finally {
      setStarting(false);
    }

    // A material made from a template is empty: it opens where its kind starts
    await finish("complete", materialHref(result));
  };

  if (starting) {
    return (
      <div className="flex min-h-60 items-center justify-center text-2xl text-neutral-400">
        <Spinner />
      </div>
    );
  }

  if (shown === "session" && session) {
    return (
      <div className="flex w-full max-w-2xl flex-col items-center gap-2">
        <p className="text-sm text-neutral-500">{t("onboarding.session.hint")}</p>
        <FlashcardsDeck
          session={session}
          isRepeatPending={false}
          onRepeat={() => undefined}
          onRestart={() => undefined}
          canUndo={false}
          onFinished={() => setPhase("celebrate")}
        />
      </div>
    );
  }

  if (shown === "celebrate") {
    return (
      <motion.section
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl bg-emerald-50 p-8 text-center motion-reduce:transform-none dark:bg-emerald-950/40"
      >
        <motion.span
          aria-hidden
          initial={{ rotate: -20, scale: 0.6 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 12 }}
          className="text-6xl"
        >
          🎉
        </motion.span>
        <h1 className="text-2xl! font-semibold!">{t("onboarding.celebrate.title")}</h1>
        <p className="text-neutral-600 dark:text-neutral-300">{t("onboarding.celebrate.text")}</p>
        <Button
          size="lg"
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          disabled={markIsPending}
          onClick={() => finish("complete")}
        >
          {markIsPending && <Spinner />} {t("onboarding.toToday")}
        </Button>
      </motion.section>
    );
  }

  if (shown === "setup") {
    return (
      <OnboardingSetup
        answers={current}
        step={questionCount}
        total={questionCount + 1}
        onBack={() => setPhase("questions")}
        onSkip={() => finish("skip")}
        onReady={startFirstSession}
        onFinish={() => finish("complete")}
        finishIsPending={markIsPending}
      />
    );
  }

  return (
    <OnboardingQuestions
      initial={{ ...current, step: Math.min(current.step ?? 0, questionCount - 1) }}
      onDone={(done) => {
        setAnswers(done);
        setPhase("setup");
      }}
      onSkip={() => finish("skip")}
    />
  );
};
