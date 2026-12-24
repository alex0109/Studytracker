"use client";

import { FC } from "react";
import Link from "next/link";
import { LuArrowRight, LuPenLine, LuSparkles } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

const VIOLET =
  "border-violet-300 bg-white text-violet-800 hover:bg-violet-50 hover:text-violet-900 dark:border-violet-800 dark:bg-neutral-950 dark:text-violet-300 dark:hover:bg-violet-950";

// The way into sentence training from elsewhere. "card" is the banner on the essays page; "button" is the compact
// entry next to the essay button on Today
export const SentenceEntry: FC<{ variant?: "card" | "button"; className?: string }> = ({ variant = "card", className }) => {
  const { t } = useTranslation();

  if (variant === "button") {
    return (
      <Button asChild variant="outline" className={cn(VIOLET, className)}>
        <Link href="/sentences">
          <LuPenLine aria-hidden /> {t("sentences.entry.button")}
        </Link>
      </Button>
    );
  }

  return (
    <Link
      href="/sentences"
      className={cn(
        "group flex items-center gap-4 rounded-2xl border border-violet-200 bg-violet-50/60 p-4 transition-colors hover:bg-violet-100/60 dark:border-violet-900 dark:bg-violet-950/30 dark:hover:bg-violet-950/50",
        className,
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300">
        <LuPenLine aria-hidden />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="flex items-center gap-1.5 font-semibold">
          {t("sentences.entry.title")}
          <LuSparkles aria-hidden className="size-3.5 opacity-70" />
        </span>
        <span className="text-sm text-neutral-600 dark:text-neutral-300">{t("sentences.entry.text")}</span>
      </span>
      <LuArrowRight aria-hidden className="ml-auto shrink-0 text-violet-500 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
};
