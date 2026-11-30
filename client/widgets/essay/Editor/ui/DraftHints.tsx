"use client";

import { FC } from "react";
import { LuArrowRight, LuCircleCheck, LuLightbulb } from "react-icons/lu";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { IEssayCorrection } from "@/entities/essay";

interface DraftHintsProps {
  corrections: IEssayCorrection[];
  // The text being written: a hint whose wrong fragment is gone is marked as dealt with
  text: string;
  lang?: string;
}

// The previous review's corrections beside the new draft. Only hints: the learner fixes the text by hand,
// there is no button that applies them
export const DraftHints: FC<DraftHintsProps> = ({ corrections, text, lang }) => {
  const { t } = useTranslation();
  const done = (correction: IEssayCorrection) => !text.includes(correction.original);
  const fixed = corrections.filter(done).length;

  return (
    <aside
      aria-label={t("essays.drafts.hintsTitle")}
      className="flex flex-col gap-3 rounded-2xl border border-violet-200 bg-violet-50/50 p-4 lg:sticky lg:top-28 lg:max-h-[70vh] lg:overflow-y-auto dark:border-violet-900 dark:bg-violet-950/20"
    >
      <div className="flex flex-col gap-0.5">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <LuLightbulb aria-hidden className="text-violet-600 dark:text-violet-400" /> {t("essays.drafts.hintsTitle")}
        </p>
        <p className="text-xs text-neutral-500">{t("essays.drafts.hintsProgress", { fixed, count: corrections.length })}</p>
      </div>
      <ol className="flex flex-col gap-2">
        {corrections.map((correction, index) => {
          const isDone = done(correction);
          return (
            <li
              key={correction.id}
              className={cn(
                "flex flex-col gap-1 rounded-xl bg-white p-3 text-sm dark:bg-neutral-900",
                isDone && "opacity-60",
              )}
            >
              <span className="flex flex-wrap items-center gap-1.5" lang={lang}>
                <span className="font-mono text-xs text-neutral-400">{index + 1}.</span>
                <span className={cn("text-rose-600 dark:text-rose-400", isDone && "line-through")}>{correction.original}</span>
                <LuArrowRight aria-hidden className="text-neutral-400" />
                <span className="font-medium text-emerald-700 dark:text-emerald-400">{correction.suggestion}</span>
                {isDone && (
                  <span className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                    <LuCircleCheck aria-hidden /> {t("essays.drafts.hintDone")}
                  </span>
                )}
              </span>
              {correction.explanation && <span className="text-xs text-neutral-600 dark:text-neutral-400">{correction.explanation}</span>}
            </li>
          );
        })}
      </ol>
    </aside>
  );
};
