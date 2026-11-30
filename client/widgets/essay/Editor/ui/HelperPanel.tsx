"use client";

import { FC } from "react";
import { LuMessageSquareQuote } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { EssayTaskType, writingHelpers } from "@/entities/essay";

interface HelperPanelProps {
  language?: string | null;
  taskType: EssayTaskType;
  onInsert: (phrase: string) => void;
}

// Linking words and useful phrases for this kind of text, shipped with the app. A tap puts the phrase where the
// cursor is; not shown in exam mode
export const HelperPanel: FC<HelperPanelProps> = ({ language, taskType, onInsert }) => {
  const { t } = useTranslation();
  const groups = writingHelpers(language, taskType);
  if (groups.length === 0) return null;

  return (
    <details className="group rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium">
        <LuMessageSquareQuote aria-hidden /> {t("essays.helpers.title")}
      </summary>
      <div className="mt-3 flex flex-col gap-3" lang={language ?? undefined}>
        {groups.map((group) => (
          <div key={group.title} className="flex flex-col gap-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{group.title}</p>
            <div className="flex flex-wrap gap-1.5">
              {group.phrases.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => onInsert(phrase)}
                  className="rounded-full bg-neutral-100 px-3 py-1 text-sm hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700"
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </details>
  );
};
