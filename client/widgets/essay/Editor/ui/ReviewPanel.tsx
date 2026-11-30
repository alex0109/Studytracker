"use client";

import { FC, useState } from "react";
import { LuAlarmClock, LuListChecks } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { CorrectionCard, EssayMarkedText, EssayResult, IEssayReviewResult } from "@/entities/essay";
import { CorrectionActions, RecurringNote } from "@/features/essay/correction-actions";
import { ShareEssayButton } from "@/features/share-card/create-share-card";
import { useFeatures } from "@/entities/material-history";
import { ReadAloud } from "./ReadAloud";

interface ReviewPanelProps {
  essayId: string;
  text: string;
  review: IEssayReviewResult;
  wordCount: number;
  lang?: string;
}

// The reviewed draft with the red pen on it: marks in the text, the chosen one explained beside it, then the scores
export const ReviewPanel: FC<ReviewPanelProps> = ({ essayId, text, review, wordCount, lang }) => {
  const { t } = useTranslation();
  const { shareCards } = useFeatures();
  const marked = review.corrections.filter((x) => x.start != null && x.end != null);
  const unmarked = review.corrections.filter((x) => x.start == null || x.end == null);
  const [activeId, setActiveId] = useState<string | undefined>(marked[0]?.id);
  const index = marked.findIndex((x) => x.id === activeId);
  const active = index >= 0 ? marked[index] : undefined;

  return (
    <div className="flex flex-col gap-4">
      {review.writtenOvertime && (
        <p className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
          <LuAlarmClock aria-hidden className="shrink-0" /> {t("essays.exam.overtimeNote")}
        </p>
      )}
      <RecurringNote language={lang} corrections={review.corrections} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section
          aria-label={t("essays.review.textLabel")}
          className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <EssayMarkedText text={text} corrections={marked} activeId={activeId} onSelect={setActiveId} lang={lang} />
        </section>
        <aside className="flex flex-col gap-3 lg:sticky lg:top-28 lg:self-start">
          {active ? (
            <CorrectionCard
              correction={active}
              number={index + 1}
              total={marked.length}
              onPrevious={index > 0 ? () => setActiveId(marked[index - 1].id) : undefined}
              onNext={index < marked.length - 1 ? () => setActiveId(marked[index + 1].id) : undefined}
              lang={lang}
              actions={<CorrectionActions correction={active} />}
            />
          ) : (
            <p className="rounded-2xl border border-dashed border-neutral-300 p-4 text-sm text-neutral-500 dark:border-neutral-700">
              {review.corrections.length === 0 ? t("essays.review.noMistakes") : t("essays.review.pickMark")}
            </p>
          )}
          {marked.length > 0 && <p className="text-xs text-neutral-500">{t("essays.review.keyboardHint")}</p>}
        </aside>
      </div>

      {unmarked.length > 0 && (
        <section className="flex flex-col gap-2 rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <LuListChecks aria-hidden /> {t("essays.review.unmarked")}
          </h3>
          <ul className="flex flex-col gap-2">
            {unmarked.map((correction, i) => (
              <li key={correction.id}>
                <CorrectionCard
                  correction={correction}
                  number={i + 1}
                  total={unmarked.length}
                  lang={lang}
                  actions={<CorrectionActions correction={correction} />}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <EssayResult review={review} wordCount={wordCount} hideCorrections />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <ReadAloud essayId={essayId} reviewId={review.id} lang={lang} />
        {shareCards && <ShareEssayButton essayId={essayId} />}
      </div>
    </div>
  );
};
