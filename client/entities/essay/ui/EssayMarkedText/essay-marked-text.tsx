"use client";

import { FC, Fragment, KeyboardEvent, ReactNode, useRef } from "react";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { EssayCorrectionCategoryName, IEssayCorrection } from "../../model";

// Each kind of mistake has its own line, not only its own colour, and every mark carries its number
export const CATEGORY_MARKS: Record<EssayCorrectionCategoryName, string> = {
  Grammar: "decoration-wavy decoration-rose-500",
  Spelling: "decoration-double decoration-rose-500",
  Vocabulary: "decoration-dashed decoration-amber-500",
  WordOrder: "decoration-solid decoration-violet-500 decoration-[3px]",
  Punctuation: "decoration-dotted decoration-sky-500 decoration-[3px]",
  Style: "decoration-dotted decoration-neutral-400",
};

interface EssayMarkedTextProps {
  text: string;
  // Corrections found in the text, in reading order; numbering follows this order
  corrections: IEssayCorrection[];
  activeId?: string;
  onSelect: (id: string) => void;
  lang?: string;
}

// The learner's own text with the red pen on it. Everything is plain React text: nothing from the model is ever
// read as HTML. Arrow keys move between marks, Enter opens one
export const EssayMarkedText: FC<EssayMarkedTextProps> = ({ text, corrections, activeId, onSelect, lang }) => {
  const { t } = useTranslation();
  const refs = useRef(new Map<string, HTMLElement>());
  const marked = corrections.filter((x) => x.start != null && x.end != null && x.end <= text.length);

  const move = (event: KeyboardEvent, id: string) => {
    const index = marked.findIndex((x) => x.id === id);
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? marked[index + 1]
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? marked[index - 1]
      : undefined;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(id);
    } else if (next) {
      event.preventDefault();
      onSelect(next.id);
      refs.current.get(next.id)?.focus();
    }
  };

  const parts: ReactNode[] = [];
  let cursor = 0;
  marked.forEach((correction, index) => {
    const start = correction.start!;
    const end = correction.end!;
    if (start < cursor) return;
    if (start > cursor) parts.push(<Fragment key={`t${cursor}`}>{text.slice(cursor, start)}</Fragment>);

    const active = correction.id === activeId;
    parts.push(
      <mark
        key={correction.id}
        ref={(element) => {
          if (element) refs.current.set(correction.id, element);
          else refs.current.delete(correction.id);
        }}
        role="button"
        tabIndex={active || (!activeId && index === 0) ? 0 : -1}
        aria-pressed={active}
        aria-label={t("essays.review.markLabel", {
          number: index + 1,
          category: t(`essays.review.categories.${correction.category}`),
          original: correction.original,
          suggestion: correction.suggestion,
        })}
        onClick={() => onSelect(correction.id)}
        onKeyDown={(event) => move(event, correction.id)}
        className={cn(
          "cursor-pointer rounded-sm bg-transparent text-inherit underline underline-offset-4 outline-none transition",
          CATEGORY_MARKS[correction.category],
          active ? "bg-amber-100 dark:bg-amber-900/50" : "hover:bg-neutral-100 dark:hover:bg-neutral-800",
          "focus-visible:ring-2 focus-visible:ring-violet-400",
        )}
      >
        {text.slice(start, end)}
        <sup aria-hidden className="ml-0.5 select-none text-[0.6em] font-semibold text-neutral-500 no-underline">
          {index + 1}
        </sup>
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) parts.push(<Fragment key={`t${cursor}`}>{text.slice(cursor)}</Fragment>);

  return (
    <div lang={lang} className="whitespace-pre-line text-base leading-loose sm:text-lg">
      {parts}
    </div>
  );
};
