"use client";

import { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LuCircleCheck, LuCircleDashed, LuTarget } from "react-icons/lu";
import { Button, toast } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { cn, logExceptionError } from "@/shared/lib";
import { useSession } from "@/shared/context";
import { useTranslation } from "@/shared/i18n";
import { essayKeys, IEssay, IEssayReviewResult, takeEssayChallenge, usesWord } from "@/entities/essay";

interface ChallengePanelProps {
  essay: IEssay;
  text: string;
  // The review of this draft: it decides which words were really used
  review?: IEssayReviewResult | null;
}

// "Use 3 words from your dictionary": words of the essay's material, due or weak ones first. While writing, a
// rough check marks the ones in the text; the review confirms inflected forms. Hidden with fewer than 3 words
export const ChallengePanel: FC<ChallengePanelProps> = ({ essay, text, review }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();
  const words = essay.draft.challengeWords;

  const take = useMutation({
    mutationFn: () => takeEssayChallenge(token, essay.id, essay.draft.id),
    onSuccess: (updated) =>
      queryClient.setQueryData<IEssay>(essayKeys.detail(essay.id), (old) =>
        old ? { ...old, challengeAvailable: false, draft: { ...old.draft, challengeWords: updated.draft.challengeWords } } : updated,
      ),
    onError: (error) => {
      logExceptionError(error, { section: "essays/:id/drafts/:draftId/challenge", userID: user?.id });
      toast({ title: `❌${t("essays.challenge.error")}`, variant: "error" });
    },
  });

  if (words.length === 0) {
    if (!essay.challengeAvailable) return null;
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-sky-300 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-sky-800">
        <p className="flex items-center gap-2 text-sm">
          <LuTarget aria-hidden className="text-sky-600 dark:text-sky-400" /> {t("essays.challenge.offer")}
        </p>
        <Button size="sm" variant="outline" onClick={() => take.mutate()} disabled={take.isPending}>
          {take.isPending && <Spinner />} {t("essays.challenge.take")}
        </Button>
      </div>
    );
  }

  const confirmed = review?.status === "Completed" ? new Set(review.usedChallengeWords ?? []) : null;
  const used = (term: string) => (confirmed ? confirmed.has(term) : usesWord(text, term));
  const count = words.filter((x) => used(x.term)).length;

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-sky-200 bg-sky-50/60 p-3 dark:border-sky-900 dark:bg-sky-950/30">
      <p className="flex items-center gap-2 text-sm font-medium">
        <LuTarget aria-hidden className="text-sky-600 dark:text-sky-400" />
        {confirmed ? t("essays.challenge.confirmed", { count, total: words.length }) : t("essays.challenge.progress", { count, total: words.length })}
      </p>
      <ul className="flex flex-wrap gap-2">
        {words.map((word) => {
          const isUsed = used(word.term);
          return (
            <li
              key={word.entryId}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-sm",
                isUsed ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" : "bg-white dark:bg-neutral-900",
              )}
            >
              {isUsed ? <LuCircleCheck aria-label={t("essays.challenge.used")} /> : <LuCircleDashed aria-label={t("essays.challenge.notYet")} />}
              <span lang={essay.language ?? undefined} className="font-medium">{word.term}</span>
              <span className="text-neutral-500">— {word.translation}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
