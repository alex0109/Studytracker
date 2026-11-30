"use client";

import { FC, useMemo, useState } from "react";
import { diffWordsWithSpace } from "diff";
import { LuGitCompareArrows } from "react-icons/lu";
import { FieldSelect, Spinner } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { EssayCriterionName, IEssay, IEssayReviewResult, useEssayDraft } from "@/entities/essay";

const CRITERIA: EssayCriterionName[] = ["TaskResponse", "Coherence", "Vocabulary", "Grammar"];

const Delta: FC<{ from?: number | null; to?: number | null }> = ({ from, to }) => {
  if (from == null || to == null) return <span className="text-neutral-400">—</span>;
  const change = to - from;
  return (
    <span
      className={cn(
        "tabular-nums font-medium",
        change > 0 ? "text-emerald-700 dark:text-emerald-400" : change < 0 ? "text-rose-600 dark:text-rose-400" : "text-neutral-500",
      )}
    >
      {from} → {to} {change !== 0 && `(${change > 0 ? "+" : ""}${change})`}
    </span>
  );
};

const scoreOf = (review: IEssayReviewResult | null | undefined, criterion: EssayCriterionName) =>
  review?.criteria.find((x) => x.criterion === criterion)?.score;

// Two drafts side by side as one text: words taken out struck through, words put in underlined, and how each
// criterion's score moved between their reviews
export const DraftCompare: FC<{ essay: IEssay }> = ({ essay }) => {
  const { t } = useTranslation();
  const drafts = [...essay.drafts].sort((a, b) => a.versionNumber - b.versionNumber);
  const [fromId, setFromId] = useState(drafts[drafts.length - 2]?.id);
  const [toId, setToId] = useState(drafts[drafts.length - 1]?.id);
  const { draftData: from, draftIsPending: fromPending } = useEssayDraft(essay.id, fromId);
  const { draftData: to, draftIsPending: toPending } = useEssayDraft(essay.id, toId);

  // The draft being written is newer on the page than on the server: its text comes from the essay
  const toText = toId === essay.draft.id ? essay.draft.text : to?.draft.text;
  const parts = useMemo(
    () => (from && toText != null ? diffWordsWithSpace(from.draft.text, toText) : []),
    [from, toText],
  );

  const options = drafts.map((draft) => ({
    value: draft.id,
    label: t("essays.drafts.option", { number: draft.versionNumber }) + (draft.score != null ? ` · ${draft.score}` : ""),
  }));

  return (
    <section aria-label={t("essays.drafts.compareTitle")} className="flex flex-col gap-4 rounded-2xl border border-neutral-200 p-4 sm:p-5 dark:border-neutral-800">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="flex items-center gap-2 text-base! font-semibold!">
          <LuGitCompareArrows aria-hidden /> {t("essays.drafts.compareTitle")}
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <FieldSelect value={fromId} onValueChange={setFromId} options={options} className="sm:w-40" />
          <FieldSelect value={toId} onValueChange={setToId} options={options} className="sm:w-40" />
        </div>
      </div>

      {fromPending || toPending ? (
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      ) : (
        <>
          {(from?.review || to?.review) && (
            <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              {CRITERIA.map((criterion) => (
                <div key={criterion} className="flex justify-between gap-3">
                  <dt className="text-neutral-600 dark:text-neutral-300">{t(`notes.essay.criteria.${criterion}`)}</dt>
                  <dd>
                    <Delta from={scoreOf(from?.review, criterion)} to={scoreOf(to?.review, criterion)} />
                  </dd>
                </div>
              ))}
              <div className="flex justify-between gap-3 font-semibold sm:col-span-2">
                <dt>{t("essays.drafts.overall")}</dt>
                <dd>
                  <Delta from={from?.review?.score} to={to?.review?.score} />
                </dd>
              </div>
            </dl>
          )}

          <p className="whitespace-pre-line text-base leading-relaxed" lang={essay.language ?? undefined}>
            {parts.map((part, index) =>
              part.added ? (
                <ins key={index} className="rounded-sm bg-emerald-100 text-emerald-900 underline decoration-emerald-500 decoration-2 underline-offset-4 dark:bg-emerald-950/60 dark:text-emerald-200">
                  <span className="sr-only">{t("essays.drafts.added")} </span>
                  {part.value}
                </ins>
              ) : part.removed ? (
                <del key={index} className="rounded-sm bg-rose-100 text-rose-800 decoration-rose-500 dark:bg-rose-950/60 dark:text-rose-300">
                  <span className="sr-only">{t("essays.drafts.removed")} </span>
                  {part.value}
                </del>
              ) : (
                <span key={index}>{part.value}</span>
              ),
            )}
          </p>
          {parts.length > 0 && parts.every((part) => !part.added && !part.removed) && (
            <p className="text-sm text-neutral-500">{t("essays.drafts.same")}</p>
          )}
        </>
      )}
    </section>
  );
};
