"use client";

import { FC, ReactNode } from "react";
import { LuBookA, LuBookCheck, LuBookMarked, LuFileText, LuHistory, LuNotebookPen } from "react-icons/lu";
import { MaterialInterfaceEnum } from "@/entities/material";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

interface Tab {
  name: MaterialInterfaceEnum;
  icon: ReactNode;
  label: string;
}

interface MaterialTabsProps {
  active: MaterialInterfaceEnum;
  onSelect: (tab: MaterialInterfaceEnum) => void;
  // The History tab shows only while material history is on for the user
  hasHistory: boolean;
}

// The material's sections, grouped so the pairing reads at a glance: the text on its own,
// then notes + dictionaries, then questions, then attempts + history. On a phone the two
// rows stack; from sm up they sit on one line. Each group is a small segmented control.
export const MaterialTabs: FC<MaterialTabsProps> = ({ active, onSelect, hasHistory }) => {
  const { t } = useTranslation();

  const E = MaterialInterfaceEnum;
  const text: Tab = { name: E.Material, icon: <LuFileText />, label: t("sections.Material") };
  const notes: Tab = { name: E.Notes, icon: <LuNotebookPen />, label: t("materials.sidebar.notes") };
  const dictionaries: Tab = { name: E.Dictionaries, icon: <LuBookA />, label: t("materials.sidebar.dictionaries") };
  const questions: Tab = { name: E.Questions, icon: <LuBookCheck />, label: t("sections.Questions") };
  const attempts: Tab = { name: E.Attempts, icon: <LuBookMarked />, label: t("sections.Attempts") };
  const history: Tab = { name: E.History, icon: <LuHistory />, label: t("sections.History") };

  // One per row on a phone; the solo tab leads, the pair follows
  const rows: Tab[][][] = [
    [[text], [notes, dictionaries]],
    [[questions], hasHistory ? [attempts, history] : [attempts]],
  ];

  return (
    <div className="my-3 flex flex-col items-center gap-2 sm:my-4 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-5">
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="flex w-full items-stretch justify-center gap-2.5 sm:w-auto sm:gap-5">
          {row.map((group, groupIndex) => (
            <div
              key={groupIndex}
              className="flex items-stretch gap-1 rounded-2xl bg-neutral-100 p-1 dark:bg-neutral-800/60"
            >
              {group.map((tab) => {
                const isActive = active === tab.name;

                return (
                  <button
                    key={tab.name}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelect(tab.name)}
                    className={cn(
                      "flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/60 sm:min-h-0 sm:py-1.5",
                      "[&_svg]:size-4 [&_svg]:shrink-0",
                      isActive
                        ? "bg-white text-neutral-900 shadow-sm ring-1 ring-neutral-900/5 dark:bg-neutral-700 dark:text-white dark:ring-white/5"
                        : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100",
                    )}
                  >
                    {tab.icon}
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
