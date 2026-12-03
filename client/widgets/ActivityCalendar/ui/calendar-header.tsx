"use client";

import { FC } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { SegmentedControl } from "@/shared/ui";
import { CalendarView, VIEWS } from "../lib/calendar";

const ARROW =
  "flex size-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800";

interface CalendarHeaderProps {
  title: string;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onMove: (step: 1 | -1) => void;
  onToday: () => void;
}

// Back, forward and today on one side; week, month or year on the other
export const CalendarHeader: FC<CalendarHeaderProps> = ({ title, view, onViewChange, onMove, onToday }) => {
  const { t } = useTranslation();

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <button type="button" aria-label={t("calendar.previous")} onClick={() => onMove(-1)} className={ARROW}>
          <LuChevronLeft aria-hidden className="size-4" />
        </button>
        <button type="button" aria-label={t("calendar.next")} onClick={() => onMove(1)} className={ARROW}>
          <LuChevronRight aria-hidden className="size-4" />
        </button>
        <h2 aria-live="polite" className="ml-1 text-lg! font-semibold! capitalize">
          {title}
        </h2>
        <button
          type="button"
          onClick={onToday}
          className="ml-1 rounded-full px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          {t("calendar.today")}
        </button>
      </div>

      <SegmentedControl
        label={t("calendar.viewLabel")}
        showLabel={false}
        value={view}
        onChange={onViewChange}
        size="sm"
        fit
        options={VIEWS.map((item) => ({ value: item, label: t(`calendar.view.${item}`) }))}
      />
    </header>
  );
};
