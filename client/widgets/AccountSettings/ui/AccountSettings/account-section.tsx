import { FC, ReactNode } from "react";
import { cn } from "@/shared/lib";

// Keeps a section's top clear of the fixed top bar and, below lg, of the sticky row of sections
export const ANCHOR = "scroll-mt-36 md:scroll-mt-48 lg:scroll-mt-32";

const TONES = {
  neutral: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  sky: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  violet: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  amber: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  danger: "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400",
} as const;

interface AccountSectionProps {
  id?: string;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  tone?: keyof typeof TONES;
  // At the right of the title, e.g. a saving mark
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

// One card of settings: a tile, a title, a line on what it is for. Same frame as the learning groups
export const AccountSection: FC<AccountSectionProps> = ({
  id,
  title,
  subtitle,
  icon,
  tone = "neutral",
  aside,
  className,
  children,
}) => (
  <section
    id={id}
    className={cn(
      ANCHOR,
      "flex flex-col gap-5 rounded-2xl border bg-white p-4 sm:p-5 dark:bg-neutral-900",
      tone === "danger"
        ? "border-red-200 dark:border-red-900/60"
        : "border-neutral-200 dark:border-neutral-800",
      className,
    )}
  >
    <header className="flex items-start gap-3">
      <span
        aria-hidden
        className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl text-lg", TONES[tone])}
      >
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="text-base! font-semibold! text-neutral-900 dark:text-neutral-50">{title}</h3>
        {subtitle && <p className="text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</p>}
      </div>
      {aside}
    </header>
    {children}
  </section>
);

interface SettingsGroupProps {
  id: string;
  title: string;
  text: string;
  children: ReactNode;
}

// A group of cards under a heading; the row of sections at the top jumps between these
export const SettingsGroup: FC<SettingsGroupProps> = ({ id, title, text, children }) => (
  <section id={id} aria-labelledby={`${id}-title`} tabIndex={-1} className={cn(ANCHOR, "flex flex-col gap-4 outline-none")}>
    <header className="flex flex-col gap-1 px-1">
      <h2 id={`${id}-title`} className="text-xl! font-semibold! tracking-tight text-neutral-900 dark:text-neutral-50">
        {title}
      </h2>
      <p className="text-sm text-pretty text-neutral-500 dark:text-neutral-400">{text}</p>
    </header>
    <div className="flex flex-col gap-3">{children}</div>
  </section>
);
