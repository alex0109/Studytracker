"use client";

import { FC, ReactNode } from "react";
import { LuArrowLeft } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

interface OnboardingFrameProps {
  step: number;
  total: number;
  title: string;
  subtitle?: string;
  // Missing on the first step
  onBack?: () => void;
  onSkip: () => void;
  skipDisabled?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

// The same around every step: where you are, back, and "skip" always in sight
export const OnboardingFrame: FC<OnboardingFrameProps> = ({
  step,
  total,
  title,
  subtitle,
  onBack,
  onSkip,
  skipDisabled,
  children,
  footer,
}) => {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="onboarding-title" className="flex w-full max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        {onBack ? (
          <Button variant="ghost" size="sm" onClick={onBack}>
            <LuArrowLeft aria-hidden /> {t("common.back")}
          </Button>
        ) : (
          <span />
        )}
        <ol aria-label={t("onboarding.progress", { step: step + 1, total })} className="flex items-center gap-2">
          {Array.from({ length: total }, (_, index) => (
            <li
              key={index}
              aria-current={index === step ? "step" : undefined}
              className={cn(
                "h-2 rounded-full transition-all motion-reduce:transition-none",
                index === step ? "w-6 bg-emerald-600" : index < step ? "w-2 bg-emerald-300" : "w-2 bg-neutral-300 dark:bg-neutral-700",
              )}
            />
          ))}
        </ol>
        <Button variant="ghost" size="sm" onClick={onSkip} disabled={skipDisabled}>
          {t("onboarding.skip")}
        </Button>
      </div>

      <header className="flex flex-col gap-1 text-center">
        <h1 id="onboarding-title" className="text-2xl! font-semibold! sm:text-3xl!">
          {title}
        </h1>
        {subtitle && <p className="text-sm text-neutral-500">{subtitle}</p>}
      </header>

      {children}

      {footer && <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">{footer}</div>}
    </section>
  );
};
