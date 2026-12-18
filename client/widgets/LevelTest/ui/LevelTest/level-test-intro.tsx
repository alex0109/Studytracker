"use client";

import { FC, useState } from "react";
import { LuArrowRight, LuCheck, LuClock, LuChartNoAxesColumnIncreasing, LuUserRound } from "react-icons/lu";
import { Button, Skeleton } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useSession } from "@/shared/context";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { EXPLANATION_LANGUAGES } from "@/entities/profile";
import { useLevelTestLanguages } from "@/entities/level-test";

interface LevelTestIntroProps {
  onStart: (language: string) => void;
  isStarting: boolean;
  startFailed: boolean;
}

export const languageName = (code: string) => EXPLANATION_LANGUAGES.find((x) => x.code === code)?.name ?? code;

// What the test is, in which language, and one button
export const LevelTestIntro: FC<LevelTestIntroProps> = ({ onStart, isStarting, startFailed }) => {
  const { t } = useTranslation();
  const { user } = useSession();
  const { levelTestLanguages, levelTestLanguagesIsPending, levelTestLanguagesError } = useLevelTestLanguages();
  const [picked, setPicked] = useState<string>();
  // With one language there is nothing to choose
  const language = picked ?? (levelTestLanguages?.length === 1 ? levelTestLanguages[0].language : undefined);

  const facts = [
    { icon: LuClock, text: t("levelTest.intro.time") },
    { icon: LuChartNoAxesColumnIncreasing, text: t("levelTest.intro.adaptive") },
    { icon: LuUserRound, text: user ? t("levelTest.intro.saved") : t("levelTest.intro.noAccount") },
  ];

  return (
    <section aria-labelledby="level-test-title" className="flex w-full max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium tracking-wide text-emerald-700 uppercase dark:text-emerald-400">
          {t("levelTest.intro.eyebrow")}
        </p>
        <h1 id="level-test-title" className="text-3xl! leading-tight font-semibold! sm:text-4xl!">
          {t("levelTest.intro.title")}
        </h1>
        <p className="max-w-xl text-neutral-600 dark:text-neutral-300">{t("levelTest.intro.text")}</p>
      </header>

      <ul className="grid gap-2 sm:grid-cols-3">
        {facts.map(({ icon: Icon, text }) => (
          <li
            key={text}
            className="flex items-center gap-2.5 rounded-xl bg-neutral-50 px-3 py-2.5 text-sm text-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
          >
            <Icon aria-hidden className="shrink-0 text-emerald-600" />
            {text}
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3">
        <h2 id="level-test-language" className="text-base! font-semibold!">
          {t("levelTest.intro.language")}
        </h2>
        {levelTestLanguagesIsPending ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
          </div>
        ) : levelTestLanguagesError ? (
          <p role="alert" className="text-sm text-red-600">
            {t("levelTest.loadFailed")}
          </p>
        ) : (
          <div role="radiogroup" aria-labelledby="level-test-language" className="grid gap-3 sm:grid-cols-2">
            {levelTestLanguages?.map((item) => {
              const selected = language === item.language;
              return (
                <button
                  key={item.language}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setPicked(item.language)}
                  className={cn(
                    "flex min-h-20 items-center gap-3 rounded-2xl border-2 bg-white p-4 text-left transition dark:bg-neutral-900",
                    "focus-visible:ring-4 focus-visible:ring-emerald-400/30 focus-visible:outline-none",
                    selected
                      ? "border-emerald-600 shadow-sm"
                      : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-700 dark:hover:border-neutral-500",
                  )}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span lang={item.language} className="text-lg font-semibold">
                      {languageName(item.language)}
                    </span>
                    <span className="text-sm text-neutral-500">
                      {t("levelTest.intro.bank", { count: item.questions })}
                    </span>
                  </span>
                  {selected && <LuCheck aria-hidden className="shrink-0 text-xl text-emerald-600" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Button
          size="lg"
          className="w-full bg-emerald-600 text-white hover:bg-emerald-700 sm:w-auto sm:self-start"
          disabled={!language || isStarting}
          onClick={() => language && onStart(language)}
        >
          {isStarting ? <Spinner /> : null} {t("levelTest.intro.start")} {!isStarting && <LuArrowRight aria-hidden />}
        </Button>
        {startFailed && (
          <p role="alert" className="text-sm text-red-600">
            {t("levelTest.startFailed")}
          </p>
        )}
        <p className="text-sm text-neutral-500">{t("levelTest.intro.disclaimer")}</p>
      </div>
    </section>
  );
};
