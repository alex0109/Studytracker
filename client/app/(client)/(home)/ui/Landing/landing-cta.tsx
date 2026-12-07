"use client";

import { FC } from "react";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { useSession } from "@/shared/context";
import { routes } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

const focus =
  "outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-50 dark:focus-visible:ring-offset-neutral-950";

// The main button follows the session, so someone already signed in goes straight to Today instead
// of the sign-up form. Square-cornered like the app's own buttons
export const LandingCta: FC = () => {
  const { t } = useTranslation();
  const { user } = useSession();

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Link
        href={user ? routes.app : "/sign-up"}
        className={cn(
          "group inline-flex h-12 items-center gap-2 rounded-xl bg-neutral-950 px-6 font-medium text-white transition-colors hover:bg-emerald-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-emerald-100",
          focus,
        )}
      >
        {user ? t("landing.top.openToday") : t("landing.top.start")}
        <LuArrowRight aria-hidden className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
      </Link>
      <Link
        href="/library"
        className={cn(
          // On a narrow screen the note moves under the label instead of splitting either of them
          "group inline-flex min-h-11 flex-wrap items-baseline gap-x-2 rounded-md py-2 font-medium text-neutral-800 dark:text-neutral-100",
          focus,
        )}
      >
        {/* Only the label is underlined: a parent's underline can't be taken off the note */}
        <span className="whitespace-nowrap underline decoration-neutral-300 underline-offset-4 transition-colors group-hover:decoration-neutral-800 dark:decoration-neutral-600 dark:group-hover:decoration-neutral-200">
          {t("landing.top.library")}
        </span>
        {!user && (
          <span className="text-sm font-normal whitespace-nowrap text-neutral-500 dark:text-neutral-400">
            · {t("landing.top.libraryNote")}
          </span>
        )}
      </Link>
    </div>
  );
};
