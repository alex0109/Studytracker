"use client";

import { FC } from "react";
import Link from "next/link";
import { LuArrowRight, LuLayers, LuPenLine, LuRepeat } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { IRecurringMistake, ruleLabelKey } from "@/entities/essay";
import { useMakeRecurringCards } from "../model/useCorrectionLearning";

// A rule the user keeps breaking, with its latest examples and one step to practise it: cards in the review queue
export const RecurringMistakeCard: FC<{ mistake: IRecurringMistake }> = ({ mistake }) => {
  const { t } = useTranslation();
  const cards = useMakeRecurringCards();

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900 dark:bg-amber-950/30">
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-200">
          <LuRepeat aria-hidden /> {t("essays.learn.recurringTitle")}
        </p>
        <p className="text-lg font-semibold">{t(ruleLabelKey(mistake.ruleCode) as "essays.rules.other")}</p>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">
          {t("essays.learn.recurringCount", { count: mistake.essays, window: mistake.window })}
        </p>
      </div>
      <ul className="flex flex-col gap-1.5" lang={mistake.language}>
        {mistake.examples.map((example) => (
          <li key={example.correctionId} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-rose-600 line-through decoration-rose-400/70 dark:text-rose-400">{example.original}</span>
            <LuArrowRight aria-hidden className="text-neutral-400" />
            <span className="font-medium text-emerald-700 dark:text-emerald-400">{example.suggestion}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => cards.mutate({ language: mistake.language, ruleCode: mistake.ruleCode })}
          disabled={cards.isPending}
        >
          {cards.isPending ? <Spinner /> : <LuLayers aria-hidden />} {t("essays.learn.practise")}
        </Button>
        {/* Practise the rule by writing a fresh sentence, not only on flashcards */}
        <Button asChild size="sm" variant="outline">
          <Link href={`/sentences?type=Rule&language=${encodeURIComponent(mistake.language)}&rule=${encodeURIComponent(mistake.ruleCode)}`}>
            <LuPenLine aria-hidden /> {t("essays.learn.drill")}
          </Link>
        </Button>
      </div>
    </section>
  );
};
