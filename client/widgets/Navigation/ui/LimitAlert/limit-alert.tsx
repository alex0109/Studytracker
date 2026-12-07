"use client";

import { FC, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { LuArrowRight, LuGauge, LuX } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { cn, formatDate } from "@/shared/lib";
import { aiFeatureLabelKey } from "@/entities/ai";
import { useLimitAlert } from "../../lib/use-limit-alert";

// How many limits are named before "and N more", so the note stays small
const NAMED = 2;
// From the right edge of a 40px icon to where the 12px arrow is centred on it
const ARROW_ON_ICON = 14;

// The orange "!" next to "Plan": something there is used up
export const LimitMark: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();

  return (
    <span
      role="img"
      aria-label={t("limits.alert.mark")}
      title={t("limits.alert.mark")}
      className={cn(
        "inline-flex size-[1.125rem] shrink-0 items-center justify-center rounded-full bg-orange-500 text-[0.7rem] leading-none font-bold text-white",
        className,
      )}
    >
      !
    </span>
  );
};

// A small dot on the account icon and the menu button, so a hidden note still leaves a trace
export const LimitDot: FC<{ className?: string }> = ({ className }) => (
  <span
    aria-hidden
    className={cn(
      "pointer-events-none absolute size-2.5 rounded-full bg-orange-500 ring-2 ring-white dark:ring-neutral-900",
      className,
    )}
  />
);

interface LimitNoticeProps {
  // Hidden while the menu it points to is open
  open: boolean;
  className?: string;
  // Where the arrow points: the middle of the icon above, from the note's right edge
  arrowClassName?: string;
  // How far the note reaches past the icon's right edge, in px; the arrow stays on the icon
  shift?: number;
}

const subscribeToScroll = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};

// The note under the account icon: which limit is used up, and the way to the plan.
// It floats over the page, so it steps aside once the page is scrolled and the dot is left
export const LimitNotice: FC<LimitNoticeProps> = ({ open, className, arrowClassName, shift }) => {
  const { t, i18n } = useTranslation();
  const { exhausted, showNotice, resetsAt, hide } = useLimitAlert();
  const atTop = useSyncExternalStore(subscribeToScroll, () => window.scrollY < 48, () => true);

  const names = exhausted.map((item) => t(aiFeatureLabelKey(item.feature), { defaultValue: item.feature }));
  const named = names.slice(0, NAMED).join(", ");
  const more = names.length - NAMED;

  return (
    <AnimatePresence>
      {open && atTop && showNotice && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          style={shift !== undefined ? { transformOrigin: "top right", right: -shift } : { transformOrigin: "top right" }}
          className={cn(
            "w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-orange-200 bg-white p-3 pr-9 text-left shadow-lg shadow-orange-900/5",
            "dark:border-orange-900/60 dark:bg-neutral-900 dark:shadow-black/40",
            className,
          )}
        >
          <span
            aria-hidden
            className={cn(
              "absolute -top-[7px] size-3 rotate-45 border-t border-l border-orange-200 bg-white dark:border-orange-900/60 dark:bg-neutral-900",
              arrowClassName,
            )}
            style={shift !== undefined ? { right: shift + ARROW_ON_ICON } : undefined}
          />
          <div className="flex items-start gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
              <LuGauge aria-hidden className="size-4" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                {t("limits.alert.title", { count: exhausted.length })}
              </p>
              <p className="text-xs break-words text-neutral-600 dark:text-neutral-300">
                {named}
                {more > 0 && ` ${t("limits.alert.more", { count: more })}`}
              </p>
              {resetsAt && (
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {t("limits.alert.renews", { date: formatDate(resetsAt, i18n.language, { day: "numeric", month: "long" }) })}
                </p>
              )}
              <Link
                href="/limits"
                className="group mt-1 inline-flex items-center gap-1 self-start text-xs font-medium text-orange-700 hover:underline dark:text-orange-300"
              >
                {t("limits.alert.open")}
                <LuArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
          <button
            type="button"
            onClick={hide}
            aria-label={t("limits.alert.hide")}
            title={t("limits.alert.hide")}
            className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <LuX aria-hidden className="size-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
