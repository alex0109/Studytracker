"use client";

import { FC } from "react";
import Link from "next/link";
import { LuChartNoAxesColumnIncreasing } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { levelLabel, useLevelTestLanguages, useMyLanguageLevels } from "@/entities/level-test";

interface LevelTestHintProps {
  language?: string | null;
  selected?: string | null;
  onPick: (level: string) => void;
}

// Under the level step: the level the test measured, or the test itself for those who don't know theirs
export const LevelTestHint: FC<LevelTestHintProps> = ({ language, selected, onPick }) => {
  const { t } = useTranslation();
  const { levelTestLanguages } = useLevelTestLanguages();
  const { myLanguageLevels } = useMyLanguageLevels();
  const measured = myLanguageLevels?.find((level) => level.language === language);
  const hasTest = levelTestLanguages?.some((item) => item.language === language);

  if (!measured && !hasTest) return null;

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-neutral-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-neutral-900/60">
      <p className="flex items-start gap-2 text-sm text-neutral-700 dark:text-neutral-200">
        <LuChartNoAxesColumnIncreasing aria-hidden className="mt-0.5 shrink-0 text-emerald-600" />
        {measured
          ? t("levelTest.onboarding.measured", { level: levelLabel(t, measured.level, measured.closerTo) })
          : t("levelTest.onboarding.unsure")}
      </p>
      {measured ? (
        measured.level !== selected && (
          <Button variant="outline" size="sm" className="shrink-0" onClick={() => onPick(measured.level)}>
            {t("levelTest.onboarding.pick", { level: measured.level })}
          </Button>
        )
      ) : (
        <Button asChild variant="outline" size="sm" className="shrink-0">
          <Link href="/level-test">{t("levelTest.onboarding.take")}</Link>
        </Button>
      )}
    </div>
  );
};
