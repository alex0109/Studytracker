"use client";

import { FC, useEffect } from "react";
import Link from "next/link";
import { LuArrowUpRight, LuLibrary, LuPenLine, LuRotateCcw } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useSession } from "@/shared/context";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { LevelWriting } from "@/features/level-test/level-writing";
import {
  ILevelTestState,
  ILevelTestTopic,
  ILevelWritingResult,
  LevelScale,
  levelLabel,
  topicName,
} from "@/entities/level-test";
import { languageName } from "./level-test-intro";

interface LevelTestResultProps {
  state: ILevelTestState;
  onRestart: () => void;
  onWriting: (writing: ILevelWritingResult) => void;
}

const RELATION_STYLES = {
  Strength: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  Weakness: "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  Even: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
} as const;

const TopicList: FC<{ title: string; topics: ILevelTestTopic[]; tone: "weak" | "strong" }> = ({ title, topics, tone }) => {
  const { i18n } = useTranslation();
  if (topics.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm! font-semibold! text-neutral-700 dark:text-neutral-200">{title}</h3>
      <ul className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <li
            key={topic.key}
            className={cn(
              "rounded-full px-3 py-1 text-sm",
              tone === "weak"
                ? "bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
                : "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
            )}
          >
            {topicName(topic, i18n.language)}
          </li>
        ))}
      </ul>
    </div>
  );
};

const Panel: FC<{ title: string; subtitle?: string; children: React.ReactNode; className?: string }> = ({
  title,
  subtitle,
  children,
  className,
}) => (
  <section
    className={cn(
      "flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-700 dark:bg-neutral-900",
      className,
    )}
  >
    <header className="flex flex-col gap-1">
      <h2 className="text-lg! font-semibold!">{title}</h2>
      {subtitle && <p className="text-sm text-neutral-500">{subtitle}</p>}
    </header>
    {children}
  </section>
);

// The level as a guide, what is strong and weak, what to read next and the optional writing part
export const LevelTestResult: FC<LevelTestResultProps> = ({ state, onRestart, onWriting }) => {
  const { t } = useTranslation();
  const { user } = useSession();
  const result = state.result!;
  const back = encodeURIComponent("/level-test");

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="flex w-full max-w-3xl flex-col gap-5">
      <section
        aria-labelledby="level-test-result"
        className="flex flex-col gap-5 rounded-3xl bg-neutral-950 p-6 text-white sm:p-8 dark:bg-neutral-900"
      >
        <p className="text-sm font-medium tracking-wide text-emerald-300 uppercase">
          {t("levelTest.result.eyebrow", { language: languageName(state.language) })}
        </p>
        <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
          <h1 id="level-test-result" className="text-7xl! leading-none font-semibold! tracking-tight tabular-nums">
            {result.level}
          </h1>
          <div className="flex flex-col pb-1">
            {result.closerTo && (
              <span className="text-lg text-emerald-200">{t("levelTest.result.closer", { level: result.closerTo })}</span>
            )}
            <span className="text-neutral-300">{t(`onboarding.levels.${result.level}`)}</span>
          </div>
        </div>
        <LevelScale
          level={result.level}
          closerTo={result.closerTo}
          writingLevel={result.writing?.level}
          onDark
        />
        <p className="text-sm text-neutral-400">
          {t("levelTest.result.guide", { correct: result.correct, answered: result.answered })}
          {result.writing && <> {t("levelTest.result.writingMark", { level: result.writing.level })}</>}
        </p>
      </section>

      {result.skills.length > 0 && (
        <Panel title={t("levelTest.result.skillsTitle")} subtitle={t("levelTest.result.skillsText")}>
          <ul className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
            {result.skills.map((skill) => (
              <li key={skill.skill} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-3">
                  <span className="font-medium sm:min-w-28">{t(`levelTest.skills.${skill.skill}`)}</span>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", RELATION_STYLES[skill.relation])}>
                    {t(`levelTest.relations.${skill.relation}`)}
                  </span>
                </span>
                <span className="text-sm text-neutral-500 tabular-nums">
                  {t("levelTest.result.correctOf", { correct: skill.correct, answered: skill.answered })}
                </span>
                <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-sm font-semibold tabular-nums dark:bg-neutral-800">
                  {skill.level}
                </span>
              </li>
            ))}
          </ul>
          {(result.weakTopics.length > 0 || result.strongTopics.length > 0) && (
            <div className="grid gap-4 border-t border-neutral-100 pt-4 sm:grid-cols-2 dark:border-neutral-800">
              <TopicList title={t("levelTest.result.weakTopics")} topics={result.weakTopics} tone="weak" />
              <TopicList title={t("levelTest.result.strongTopics")} topics={result.strongTopics} tone="strong" />
            </div>
          )}
        </Panel>
      )}

      {result.writingTask && (
        // A guest's card says the same in its own words
        <Panel title={t("levelTest.writing.title")} subtitle={user ? t("levelTest.writing.text") : undefined}>
          {user ? (
            <LevelWriting
              attemptId={state.attemptId}
              language={state.language}
              task={result.writingTask}
              writing={result.writing}
              onChecked={onWriting}
            />
          ) : (
            <div className="flex flex-col gap-3 rounded-xl bg-sky-50 p-4 dark:bg-sky-950/30">
              <p className="flex items-start gap-2 text-neutral-700 dark:text-neutral-200">
                <LuPenLine aria-hidden className="mt-1 shrink-0 text-sky-600" />
                {t("levelTest.guest.text")}
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button asChild className="bg-sky-600 text-white hover:bg-sky-700">
                  <Link href={`/sign-up?redirect=${back}`}>{t("levelTest.guest.signUp")}</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/sign-in?redirect=${back}`}>{t("levelTest.guest.signIn")}</Link>
                </Button>
              </div>
            </div>
          )}
        </Panel>
      )}

      <Panel
        title={t("levelTest.result.materialsTitle")}
        subtitle={t("levelTest.result.materialsText", { level: levelLabel(t, result.level, result.closerTo) })}
      >
        {result.materials.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-3">
            {result.materials.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/library/${item.id}`}
                  className="group flex h-full flex-col gap-2 rounded-xl border border-neutral-200 p-4 transition hover:border-neutral-400 focus-visible:ring-4 focus-visible:ring-emerald-400/30 focus-visible:outline-none dark:border-neutral-700 dark:hover:border-neutral-500"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-medium text-neutral-900 dark:text-neutral-50">{item.title}</span>
                    <LuArrowUpRight aria-hidden className="mt-1 shrink-0 text-neutral-400 group-hover:text-neutral-700" />
                  </span>
                  <span className="mt-auto flex flex-wrap gap-x-2 text-xs text-neutral-500">
                    {item.level && <span className="font-semibold text-neutral-700 dark:text-neutral-300">{item.level}</span>}
                    {item.wordsCount > 0 && <span>{t("library.counts.words", { count: item.wordsCount })}</span>}
                    {item.questionsCount > 0 && <span>{t("library.counts.questions", { count: item.questionsCount })}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-500">{t("levelTest.result.noMaterials")}</p>
        )}
        <Button asChild variant="outline" className="self-start">
          <Link href="/library">
            <LuLibrary aria-hidden /> {t("levelTest.result.library")}
          </Link>
        </Button>
      </Panel>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-neutral-500">
          {user ? t("levelTest.result.savedToProfile") : t("levelTest.result.savedHere")}
        </p>
        <Button variant="ghost" onClick={onRestart} className="self-start sm:self-auto">
          <LuRotateCcw aria-hidden /> {t("levelTest.result.again")}
        </Button>
      </div>
    </div>
  );
};
