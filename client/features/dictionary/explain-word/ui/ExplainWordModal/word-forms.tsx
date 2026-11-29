"use client";

import { FC } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import type { IWordForms } from "@/entities/ai";

// Every form of the word as a small reference table per tense or category
export const WordForms: FC<{ forms: IWordForms }> = ({ forms }) => {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-3">
      <h4 className="text-xs! font-semibold! uppercase tracking-wider text-neutral-400">{t("dictionary.explain.forms")}</h4>
      {forms.summary && <p className="text-sm text-pretty text-neutral-600 dark:text-neutral-400">{forms.summary}</p>}

      {forms.groups.length > 0 && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {forms.groups.map((group) => (
            <div
              key={group.title}
              className="flex flex-col overflow-hidden rounded-2xl border border-neutral-100 dark:border-neutral-800"
            >
              <p className="bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-900 dark:bg-violet-950/40 dark:text-violet-200">
                {group.title}
              </p>
              <dl className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {group.forms.map((row) => (
                  <div key={`${row.label}:${row.form}`} className="flex items-baseline justify-between gap-3 px-3 py-1.5">
                    <dt className="shrink-0 text-xs text-neutral-500 dark:text-neutral-400">{row.label}</dt>
                    <dd className="text-right font-medium text-neutral-900 break-words dark:text-neutral-100">{row.form}</dd>
                  </div>
                ))}
              </dl>
              {group.note && (
                <p className="flex items-start gap-1.5 border-t border-amber-100 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                  <LuTriangleAlert aria-hidden className="mt-0.5 shrink-0" /> {group.note}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
