"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { LuTrash2 } from "react-icons/lu";
import { Button, Skeleton } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { EXPLANATION_LANGUAGES } from "@/entities/profile";
import { LevelScale, levelLabel, useDeleteLanguageLevel, useMyLanguageLevels } from "@/entities/level-test";

const languageName = (code: string) => EXPLANATION_LANGUAGES.find((x) => x.code === code)?.name ?? code;

// Levels measured by the placement test, one per language; removing one only forgets the level
export const MyLanguageLevels: FC = () => {
  const { t, i18n } = useTranslation();
  const { myLanguageLevels, myLanguageLevelsIsPending, myLanguageLevelsError } = useMyLanguageLevels();
  const { deleteLanguageLevel, deleteLanguageLevelIsPending } = useDeleteLanguageLevel();
  const [confirming, setConfirming] = useState<string>();

  if (myLanguageLevelsIsPending) return <Skeleton className="h-16 rounded-xl" />;

  return (
    <div className="flex flex-col gap-4">
      {myLanguageLevelsError ? (
        <p role="alert" className="text-sm text-red-600">
          {t("levelTest.loadFailed")}
        </p>
      ) : myLanguageLevels && myLanguageLevels.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {myLanguageLevels.map((level) => (
            <li
              key={level.language}
              className="flex flex-col gap-3 rounded-xl bg-neutral-50 p-4 dark:bg-neutral-800/50"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-col">
                  <span className="font-semibold">{languageName(level.language)}</span>
                  <span className="text-sm text-neutral-600 dark:text-neutral-300">
                    {levelLabel(t, level.level, level.closerTo)}
                    {level.writingLevel && ` · ${t("levelTest.settings.writing", { level: level.writingLevel })}`}
                  </span>
                  <span className="text-xs text-neutral-500">
                    {t("levelTest.settings.measured", {
                      date: new Date(level.measuredAt).toLocaleDateString(i18n.language, {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }),
                    })}
                  </span>
                </div>
                {confirming === level.language ? (
                  <span className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600"
                      disabled={deleteLanguageLevelIsPending}
                      onClick={async () => {
                        try {
                          await deleteLanguageLevel(level.language);
                        } finally {
                          setConfirming(undefined);
                        }
                      }}
                    >
                      {deleteLanguageLevelIsPending && <Spinner />} {t("levelTest.settings.removeConfirm")}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setConfirming(undefined)}>
                      {t("common.cancel")}
                    </Button>
                  </span>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={t("levelTest.settings.remove", { language: languageName(level.language) })}
                    onClick={() => setConfirming(level.language)}
                  >
                    <LuTrash2 aria-hidden />
                  </Button>
                )}
              </div>
              <LevelScale level={level.level} closerTo={level.closerTo} writingLevel={level.writingLevel} size="sm" />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-neutral-300 p-4 text-sm text-pretty text-neutral-600 dark:border-neutral-700 dark:text-neutral-300">
          {t("levelTest.settings.empty")}
        </p>
      )}
      {/* Without a level yet, taking the test is the one thing to do here */}
      <Button
        asChild
        variant={myLanguageLevels?.length ? "outline" : "default"}
        className="w-full sm:w-auto sm:self-start"
      >
        <Link href="/level-test">
          {myLanguageLevels?.length ? t("levelTest.settings.again") : t("levelTest.settings.take")}
        </Link>
      </Button>
    </div>
  );
};
