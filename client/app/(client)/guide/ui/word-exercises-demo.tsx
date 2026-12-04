"use client";

import { FC } from "react";
import { LuKeyboard, LuSparkles } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { DemoPanel } from "../../(home)/ui/Features/demos/demo-card";

// "Type the word" with a slip marked, and an AI-checked sentence with the red pen on it
export const WordExercisesDemo: FC = () => {
  const { t } = useTranslation();

  return (
    <DemoPanel className="flex flex-col gap-3">
      <div className="flex flex-col items-center gap-1 rounded-xl bg-neutral-50 p-3 text-center dark:bg-neutral-900">
        <span className="inline-flex items-center gap-1 text-xs text-sky-700 dark:text-sky-300">
          <LuKeyboard aria-hidden /> {t("guide.demo.exercises.typing")}
        </span>
        <span className="text-sm text-neutral-500">велосипед</span>
        <span className="font-semibold text-amber-600 dark:text-amber-400">{t("guide.demo.exercises.almost")}</span>
        <span className="text-lg font-bold" lang="de">
          das Fah<mark className="rounded bg-amber-200 px-0.5 text-inherit dark:bg-amber-700/60">r</mark>rad
        </span>
      </div>
      <div className="flex flex-col gap-1 rounded-xl bg-neutral-50 p-3 dark:bg-neutral-900">
        <span className="inline-flex items-center gap-1 text-xs text-violet-700 dark:text-violet-300">
          <LuSparkles aria-hidden /> {t("guide.demo.exercises.sentence")}
        </span>
        <span className="text-sm" lang="de">
          Ich fahre mit{" "}
          <span className="underline decoration-rose-500 decoration-wavy underline-offset-4">der Fahrrad</span> zur Arbeit.
        </span>
        <span className="text-xs text-neutral-500" lang="de">
          → dem Fahrrad
        </span>
      </div>
    </DemoPanel>
  );
};
