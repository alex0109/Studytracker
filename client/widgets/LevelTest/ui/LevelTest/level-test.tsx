"use client";

import { FC } from "react";
import { Button, Skeleton } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { useLevelTestAttempt } from "../../model/use-level-test-attempt";
import { LevelTestIntro } from "./level-test-intro";
import { LevelTestQuestion } from "./level-test-question";
import { LevelTestResult } from "./level-test-result";

// The placement test: choose a language, answer one question at a time, see the level. Open to guests
export const LevelTest: FC = () => {
  const { t } = useTranslation();
  const flow = useLevelTestAttempt();

  if (flow.stored === undefined || flow.attemptIsPending || (flow.stored && !flow.state && !flow.attemptError)) {
    return (
      <div className="flex w-full max-w-2xl flex-col gap-4" aria-busy>
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    );
  }

  if (flow.stored && flow.attemptError) {
    return (
      <div role="alert" className="flex w-full max-w-md flex-col items-center gap-4 text-center">
        <p className="text-neutral-600 dark:text-neutral-300">{t("levelTest.loadFailed")}</p>
        <div className="flex gap-2">
          <Button onClick={() => flow.retryAttempt()}>{t("levelTest.retry")}</Button>
          <Button variant="outline" onClick={flow.restart}>
            {t("levelTest.result.again")}
          </Button>
        </div>
      </div>
    );
  }

  if (!flow.stored || !flow.state) {
    return <LevelTestIntro onStart={flow.start} isStarting={flow.startIsPending} startFailed={!!flow.startError} />;
  }

  if (flow.state.finished && flow.state.result) {
    return <LevelTestResult state={flow.state} onRestart={flow.restart} onWriting={flow.setWriting} />;
  }

  if (!flow.state.question) {
    // A finished test without a result, or a question gone from the bank: nothing to show but a new start
    return (
      <div className="flex w-full max-w-md flex-col items-center gap-4 text-center">
        <p className="text-neutral-600 dark:text-neutral-300">{t("levelTest.loadFailed")}</p>
        <Button onClick={flow.restart}>{t("levelTest.result.again")}</Button>
      </div>
    );
  }

  return (
    <LevelTestQuestion
      // A new question starts with nothing picked
      key={flow.state.question.id}
      state={flow.state}
      onAnswer={(itemId, choice) => flow.answer({ itemId, choice })}
      isAnswering={flow.answerIsPending}
      answerFailed={!!flow.answerError}
      onRestart={flow.restart}
    />
  );
};
