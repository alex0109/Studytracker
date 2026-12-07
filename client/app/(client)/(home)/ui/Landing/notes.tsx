import { FC } from "react";
import Link from "next/link";
import type { TFunction } from "i18next";
import { LuArrowRight } from "react-icons/lu";
import { routes } from "@/shared/config";

// One list for the page and for the FAQPage data search engines read
export const FAQ_ITEMS = ["free", "fsrs", "what", "account", "languages", "devices"] as const;

// The questions people ask before day 0, as plain notes under the timeline: every answer is open,
// nothing to click, and all of it is in the page for search. Lined up with the timeline's text
export const Notes: FC<{ t: TFunction }> = ({ t }) => (
  <section
    id="faq"
    aria-labelledby="faq-title"
    className="grid scroll-mt-24 grid-cols-[1rem_minmax(0,1fr)] gap-x-3 sm:gap-x-5 lg:grid-cols-[4.5rem_7rem_minmax(0,1fr)] lg:gap-x-6"
  >
    <div className="col-start-2 flex flex-col gap-10 border-t border-neutral-200 pt-12 lg:col-start-3 dark:border-neutral-800">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <h2 id="faq-title" className="text-3xl! leading-[1.1]! font-semibold! tracking-[-0.025em] sm:text-4xl!">
          {t("landing.faq.title")}
        </h2>
        <Link
          href={routes.guide}
          className="group inline-flex items-center gap-2 rounded-md font-medium text-emerald-700 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-4 focus-visible:ring-offset-neutral-50 dark:text-emerald-400 dark:focus-visible:ring-offset-neutral-950"
        >
          {t("landing.features.guideLink")}
          <LuArrowRight aria-hidden className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
        </Link>
      </div>

      <ol className="grid gap-x-12 gap-y-9 lg:grid-cols-2">
        {FAQ_ITEMS.map((item, index) => (
          <li key={item} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2">
            <span aria-hidden className="pt-0.5 text-sm font-medium text-neutral-400 tabular-nums dark:text-neutral-500">
              {index + 1}
            </span>
            <div className="flex flex-col gap-2">
              <h3 className="text-lg! leading-snug! font-semibold! text-neutral-900 dark:text-neutral-50">
                {t(`landing.faq.items.${item}.q`)}
              </h3>
              <p className="text-neutral-600 text-pretty dark:text-neutral-400">{t(`landing.faq.items.${item}.a`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
