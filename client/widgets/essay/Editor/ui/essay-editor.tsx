"use client";

import { FC, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { isAxiosError } from "axios";
import { LuArrowLeft, LuCircleAlert, LuCircleCheck, LuClock, LuFeather, LuFolder, LuHistory, LuLock } from "react-icons/lu";
import { toast } from "@/shared/radix-ui";
import { EmptyState, Spinner } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { aiKeys } from "@/entities/ai";
import {
  ESSAY_EXAMS,
  ESSAY_MIN_WORDS,
  essayKeys,
  EssayResult,
  IEssay,
  IEssayCorrection,
  IEssayDraft,
  IEssayReviewResult,
  parseEssayFormat,
  useEssay,
  useEssayReview,
} from "@/entities/essay";
import { useSubmitReview } from "../model/useSubmitReview";
import { ReviewPanel } from "./ReviewPanel";
import { SubmitReviewButton } from "./SubmitReviewButton";
import { DraftHints } from "./DraftHints";
import { DraftCompare } from "./DraftCompare";
import { ExamBar } from "./ExamBar";
import { HelperPanel } from "./HelperPanel";
import { ChallengePanel } from "./ChallengePanel";
import { useExamClock } from "../model/useExamClock";
import { useEssayAutosave } from "../model/useEssayAutosave";
import { DraftConflictDialog } from "./DraftConflictDialog";
import { DraftSaveIndicator } from "./DraftSaveIndicator";
import { EssayLanguagePicker } from "./EssayLanguagePicker";
import { EssayTitleField } from "./EssayTitleField";
import { NewDraftButton } from "./NewDraftButton";
import { DeleteEssayButton } from "./DeleteEssayButton";

const fitHeight = (element: HTMLTextAreaElement | null) => {
  if (!element) return;
  element.style.height = "auto";
  element.style.height = `${Math.max(element.scrollHeight, 320)}px`;
};

// The text of the current draft: a plain field that grows with the text, saved as it is typed
interface DraftEditorProps {
  essay: IEssay;
  draft: IEssayDraft;
  // The review of this draft, when it has one
  review?: IEssayReviewResult | null;
  // Corrections of the previous draft's review, shown beside a new draft
  hints?: IEssayCorrection[];
  onSubmitted: (reviewId: string) => void;
}

const DraftEditor: FC<DraftEditorProps> = ({ essay, draft, review, hints, onSubmitted }) => {
  const { t } = useTranslation();
  const { text, setText, flush, whenSaved, state, conflict, keepMine, takeTheirs, editable, restored, wordCount } =
    useEssayAutosave(essay.id, draft);
  const { submitReview, submitReviewIsPending } = useSubmitReview(essay.id, draft.id, whenSaved);
  const submit = () =>
    submitReview()
      .then(({ review: started }) => onSubmitted(started.id))
      .catch(() => {});
  const ref = useRef<HTMLTextAreaElement>(null);
  const exam = useExamClock(essay, draft);
  // With locking, the field closes when the countdown ends; the server refuses late saves either way
  const readOnly = state === "locked" || (exam.expired && essay.examOnExpiry === "Lock");

  useLayoutEffect(() => fitHeight(ref.current), [text]);

  // A helper phrase goes where the cursor is
  const insert = (phrase: string) => {
    const field = ref.current;
    const at = field?.selectionStart ?? text.length;
    const end = field?.selectionEnd ?? at;
    const before = text.slice(0, at);
    const spacer = before.length > 0 && !/\s$/.test(before) ? " " : "";
    setText(`${before}${spacer}${phrase} ${text.slice(end)}`);
    requestAnimationFrame(() => {
      const caret = at + spacer.length + phrase.length + 1;
      field?.focus();
      field?.setSelectionRange(caret, caret);
    });
  };

  // The bar fills towards the task's minimum, or the minimum a review needs
  const target = essay.minWords ?? ESSAY_MIN_WORDS;
  const progress = Math.min(1, wordCount / target);
  const reached = wordCount >= target;
  const over = !!essay.maxWords && wordCount > essay.maxWords;

  return (
    <div className="flex flex-col gap-3">
      {restored && (
        <p className="flex items-center gap-2 rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
          <LuHistory aria-hidden className="shrink-0" /> {t("essays.editor.restored")}
        </p>
      )}

      {editable && !!essay.timeLimitMinutes && (
        <ExamBar essay={essay} remainingMs={exam.remainingMs} totalMs={exam.totalMs} />
      )}

      {editable ? (
        <div className={cn("grid gap-4", !exam.active && hints && hints.length > 0 && "lg:grid-cols-[minmax(0,1fr)_18rem]")}>
        <textarea
          ref={ref}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={flush}
          readOnly={readOnly}
          lang={essay.language ?? undefined}
          // The essay is the learner's own work: no browser corrections while writing
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="sentences"
          aria-label={t("essays.editor.textLabel")}
          placeholder={t("essays.editor.placeholder")}
          className="min-h-80 w-full resize-none rounded-2xl border border-neutral-200 bg-white p-4 text-base leading-relaxed outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-200 sm:p-6 sm:text-lg dark:border-neutral-800 dark:bg-neutral-900 dark:focus:border-orange-800 dark:focus:ring-orange-900"
        />
          {/* No help of any kind in exam mode */}
          {!exam.active && hints && hints.length > 0 && <DraftHints corrections={hints} text={text} lang={essay.language ?? undefined} />}
        </div>
      ) : review?.status === "Completed" ? (
        <ReviewPanel essayId={essay.id} text={text} review={review} wordCount={wordCount} lang={essay.language ?? undefined} />
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900/60">
          {review?.status === "Pending" && (
            <p role="status" className="flex items-center gap-2 text-sm font-medium text-violet-700 dark:text-violet-300">
              <Spinner /> {t("essays.review.pending")}
            </p>
          )}
          <p className="flex items-center gap-2 text-xs font-medium text-neutral-500">
            <LuLock aria-hidden /> {t("essays.editor.submitted")}
          </p>
          <p className="whitespace-pre-line text-base leading-relaxed sm:text-lg" lang={essay.language ?? undefined}>
            {text || "—"}
          </p>
        </div>
      )}

      {editable && !exam.active && (
        <>
          <ChallengePanel essay={essay} text={text} />
          <HelperPanel language={essay.language} taskType={essay.taskType} onInsert={insert} />
        </>
      )}
      {!editable && draft.challengeWords.length > 0 && <ChallengePanel essay={essay} text={text} review={review} />}

      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 dark:border-neutral-800 dark:bg-neutral-900/80">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <p className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold tabular-nums">{wordCount}</span>
              <span className="text-sm text-neutral-500 dark:text-neutral-400">
                {essay.maxWords
                  ? t("essays.editor.wordRange", { min: target, max: essay.maxWords })
                  : t("essays.editor.ofWords", { count: target })}
              </span>
            </p>
            {reached && !over && (
              <span className="flex items-center gap-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                <LuCircleCheck aria-hidden /> {t("essays.editor.minimumReached")}
              </span>
            )}
            {over && <span className="text-sm font-medium text-amber-700 dark:text-amber-400">{t("essays.editor.overMaximum")}</span>}
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={target}
            aria-valuenow={Math.min(wordCount, target)}
            aria-label={t("essays.editor.wordsProgress")}
          >
            <div
              className={cn("h-full rounded-full transition-[width] duration-500", reached ? "bg-emerald-500" : "bg-orange-400")}
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
        {editable ? (
          <div className="flex flex-col gap-2 sm:items-end">
            <SubmitReviewButton
              wordCount={wordCount}
              disabled={!essay.language || state === "conflict"}
              pending={submitReviewIsPending}
              onSubmit={submit}
            />
            <DraftSaveIndicator state={state} />
          </div>
        ) : review?.status === "Pending" ? null : (
          <NewDraftButton essayId={essay.id} />
        )}
      </div>

      <DraftConflictDialog conflict={conflict} onKeepMine={keepMine} onTakeTheirs={takeTheirs} />
    </div>
  );
};

// One essay: its task, the text of the current draft with autosave, and the review of the last submitted draft
export const EssayEditor: FC<{ essayId: string }> = ({ essayId }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { essayData: essay, essayIsPending, essayError } = useEssay(essayId);

  // A review being written is followed until it is done; one already running when the page opens too
  const [trackedId, setTrackedId] = useState<string>();
  const [outcome, setOutcome] = useState<IEssayReviewResult | null>(null);
  const pendingOnOpen = essay?.review?.status === "Pending" ? essay.review.id : undefined;
  const followedId = trackedId ?? pendingOnOpen;
  const { reviewData } = useEssayReview(essayId, followedId);

  // A finished review is taken in once, while rendering: what it changes on the page follows at once
  const [handled, setHandled] = useState<IEssayReviewResult | null>(null);
  if (reviewData && reviewData.status !== "Pending" && reviewData.id === followedId && handled?.id !== reviewData.id) {
    setHandled(reviewData);
    setTrackedId(undefined);
    setOutcome(reviewData.status === "Completed" ? null : reviewData);
  }

  // Then the essay, the list and the AI usage are asked again
  useEffect(() => {
    if (!handled) return;
    queryClient.invalidateQueries({ queryKey: essayKeys.detail(essayId) });
    queryClient.invalidateQueries({ queryKey: essayKeys.lists() });
    queryClient.invalidateQueries({ queryKey: aiKeys.usage() });
    if (handled.status === "Completed") toast({ title: `✨${t("essays.review.done")}`, variant: "success" });
  }, [essayId, handled, queryClient, t]);

  if (essayIsPending) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (!essay) {
    const missing = isAxiosError(essayError) && essayError.response?.status === 404;
    return (
      <EmptyState
        icon={<LuFeather />}
        title={missing ? t("essays.editor.notFound") : t("essays.editor.loadError")}
        action={
          <Link href="/essays" className="text-sm font-medium text-orange-700 underline dark:text-orange-300">
            {t("essays.backToList")}
          </Link>
        }
      />
    );
  }

  const format = parseEssayFormat(essay.format);
  const chips = [
    essay.language ? t(`essays.languages.${essay.language}` as "essays.languages.de") : null,
    format ? `${ESSAY_EXAMS[format.exam].name} ${format.level}` : essay.level,
    t(`essays.taskTypes.${essay.taskType}`),
  ].filter(Boolean);

  return (
    <article className="flex w-full max-w-3xl flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/essays"
          className="flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
        >
          <LuArrowLeft aria-hidden /> {t("essays.backToList")}
        </Link>
        <DeleteEssayButton essayId={essay.id} />
      </div>

      <header className="flex flex-col gap-2">
        <EssayTitleField essayId={essay.id} title={essay.title} />
        <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
          {chips.map((chip) => (
            <span key={chip} className="rounded-full bg-neutral-100 px-2.5 py-0.5 dark:bg-neutral-800">
              {chip}
            </span>
          ))}
          {essay.timeLimitMinutes && (
            <span className="flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 dark:bg-neutral-800">
              <LuClock aria-hidden /> {t("essays.editor.minutes", { count: essay.timeLimitMinutes })}
            </span>
          )}
          {essay.materialId && essay.materialTitle && (
            <Link
              href={`/materials?material=${essay.materialId}`}
              className="flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700"
            >
              <LuFolder aria-hidden /> {essay.materialTitle}
            </Link>
          )}
          {essay.drafts.length > 1 && (
            <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 dark:bg-neutral-800">
              {t("essays.editor.draftOf", { number: essay.draft.versionNumber, count: essay.drafts.length })}
            </span>
          )}
        </div>
      </header>

      {!essay.language && <EssayLanguagePicker essayId={essay.id} />}

      {essay.task && (
        <section
          aria-label={t("essays.fields.task")}
          className="whitespace-pre-line rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-sm leading-relaxed text-neutral-800 sm:p-5 dark:border-orange-900 dark:bg-orange-950/30 dark:text-neutral-200"
          lang={essay.language ?? undefined}
        >
          {essay.task}
        </section>
      )}

      {outcome && (
        <p role="alert" className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          <LuCircleAlert aria-hidden className="mt-0.5 shrink-0" />
          {outcome.status === "Rejected" && outcome.rejectReason
            ? t(`essays.review.rejected.${outcome.rejectReason}`)
            : t("essays.review.failed")}
        </p>
      )}

      {/* A new draft is a new editor: it starts from its own text and version */}
      <DraftEditor
        key={essay.draft.id}
        essay={essay}
        draft={essay.draft}
        review={essay.review?.draftId === essay.draft.id ? essay.review : null}
        hints={
          essay.review?.status === "Completed" && essay.review.draftId !== essay.draft.id && !essay.draft.submittedAt
            ? essay.review.corrections
            : undefined
        }
        onSubmitted={(reviewId) => {
          setOutcome(null);
          setTrackedId(reviewId);
        }}
      />

      {/* The review of an earlier draft stays readable while the next one is written */}
      {essay.review && essay.review.status === "Completed" && essay.review.draftId !== essay.draft.id && (
        <EssayResult
          review={essay.review}
          wordCount={essay.drafts.find((x) => x.id === essay.review!.draftId)?.wordCount ?? 0}
          hideCorrections={!essay.draft.submittedAt}
        />
      )}

      {essay.drafts.length > 1 && <DraftCompare essay={essay} />}
    </article>
  );
};
