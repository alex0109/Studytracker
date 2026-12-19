"use client";

import { FC, MouseEvent, useEffect, useRef } from "react";
import type { IconType } from "react-icons";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

export interface SettingsNavItem {
  id: string;
  label: string;
  icon: IconType;
}

interface SettingsNavProps {
  items: SettingsNavItem[];
  active: string;
  onJump: (id: string) => void;
}

// The sections of the page. Below lg a row of chips that sticks under the top bar and keeps the current
// one in view; from lg a column beside the settings. Plain links underneath, so they work before scripts do
export const SettingsNav: FC<SettingsNavProps> = ({ items, active, onJump }) => {
  const { t } = useTranslation();
  const row = useRef<HTMLDivElement>(null);

  // The current chip slides to the middle of the row as the page scrolls
  useEffect(() => {
    const container = row.current;
    const chip = container?.querySelector<HTMLElement>(`[data-section="${active}"]`);
    if (!container || !chip) return;
    const left = chip.offsetLeft - (container.clientWidth - chip.offsetWidth) / 2;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [active]);

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    // A new tab or window keeps the browser's own way
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onJump(id);
  };

  return (
    <>
      <nav
        aria-label={t("account.settings.nav")}
        className="sticky top-[4.5rem] z-30 -mx-4 mb-6 border-b border-neutral-200/70 bg-neutral-50/85 backdrop-blur-md md:top-[7.75rem] lg:hidden dark:border-neutral-800/70 dark:bg-neutral-950/85"
      >
        <div
          ref={row}
          className="flex gap-1.5 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map(({ id, label, icon: Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              data-section={id}
              aria-current={active === id ? "true" : undefined}
              onClick={(event) => jump(event, id)}
              className={cn(
                "flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                active === id
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "text-neutral-600 hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white",
              )}
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              {label}
            </a>
          ))}
        </div>
      </nav>

      <nav aria-label={t("account.settings.nav")} className="sticky top-32 hidden self-start lg:block">
        <ul className="flex flex-col gap-0.5">
          {items.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                onClick={(event) => jump(event, id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                  active === id
                    ? "bg-white font-medium text-neutral-900 shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-900 dark:text-neutral-50 dark:ring-neutral-800"
                    : "text-neutral-500 hover:bg-white/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900/60 dark:hover:text-neutral-100",
                )}
              >
                <Icon
                  aria-hidden
                  className={cn("size-4 shrink-0", active === id && "text-emerald-600 dark:text-emerald-400")}
                />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
};
