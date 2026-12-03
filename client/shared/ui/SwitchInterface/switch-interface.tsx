import { FC, useId } from "react";
import { useActiveSectionContext } from "@/shared/context";
import { Button, Separator } from "@/shared/radix-ui";
import { LayoutGroup, motion } from "framer-motion";
import type { switchInterfaceType } from "./switch-interface.type";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";

type SectionName = "Material" | "Questions" | "Attempts" | "History" | "Note";

interface SwitchInterfaceProps {
  switchInterface: switchInterfaceType[];
}

export const SwitchInterface: FC<SwitchInterfaceProps> = ({
  switchInterface,
}) => {
  const { t } = useTranslation();
  const { activeSection, setActiveSection, setTimeOfLastClick } =
    useActiveSectionContext();
  // The section is shared by materials, notes and dictionaries: one opened after another
  // may carry a section it doesn't have, and then its first tab is the one shown
  const current = switchInterface.some((item) => item.name === activeSection)
    ? activeSection
    : switchInterface[0]?.name;
  // Every tab bar slides its own underline
  const group = useId();

  return (
    <div className="flex flex-col w-full justify-center items-start my-3 sm:my-4">
      <LayoutGroup id={group}>
        <div className="flex w-full flex-nowrap items-stretch justify-center gap-0.5 sm:gap-5 sm:px-5">
          {switchInterface.map((item, index) => {
            const isActive = current === item.name;

            return (
              <motion.div
                key={item.key}
                initial={{ y: -6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.25, delay: index * 0.04 }}
                className="flex min-w-0 flex-1 justify-center"
              >
                <Button
                  size="lg"
                  aria-pressed={isActive}
                  className={cn(
                    // On a phone the icon goes above the word, so four tabs fit without cutting their names
                    // The button's own phone sizes (taller, bigger text) are replaced here, so they are named with max-sm too
                    "relative h-auto min-h-12 w-full min-w-0 flex-col gap-0.5 whitespace-normal px-0.5 py-1.5 text-xs leading-tight hover:bg-transparent has-[>svg]:px-0.5",
                    "max-sm:h-auto max-sm:min-h-12 max-sm:px-0.5 max-sm:text-xs max-[359px]:text-[11px]",
                    "sm:h-10 sm:w-auto sm:flex-row sm:gap-2 sm:whitespace-nowrap sm:px-3 sm:py-0 sm:text-lg sm:has-[>svg]:px-3",
                    item.tone === "emerald"
                      ? isActive
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-950/60"
                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                      : isActive
                        ? "text-neutral-950 dark:text-white"
                        : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                  )}
                  variant="ghost"
                  onClick={() => {
                    setActiveSection(item.name);
                    setTimeOfLastClick(Date.now());
                  }}
                >
                  {item.icon}
                  <span className="max-w-full text-center break-words [hyphens:auto] sm:truncate">
                    {t(`sections.${item.name as SectionName}`)}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="tab-underline"
                      aria-hidden
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-current"
                      transition={{ type: "spring", stiffness: 480, damping: 36 }}
                    />
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </LayoutGroup>
      <Separator className="mt-2" />
    </div>
  );
};
