import { FC, ReactNode } from "react";
import { cn } from "@/shared/lib";

// The card every block of the history sits in, like the statistics page
export const Section: FC<{ title?: string; subtitle?: string; className?: string; children: ReactNode }> = ({
  title,
  subtitle,
  className,
  children,
}) => (
  <section
    className={cn(
      "min-w-0 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none",
      className,
    )}
  >
    {title && (
      <header className="mb-4">
        <h3 className="text-base font-medium text-neutral-900 dark:text-neutral-50">{title}</h3>
        {subtitle && <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</p>}
      </header>
    )}
    {children}
  </section>
);
