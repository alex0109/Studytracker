"use client";

import { FC, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuSparkles, LuX } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { useOnboarding } from "@/entities/onboarding";
import { useOnboardingActions } from "@/features/onboarding/questionnaire";

// On Today: a new user goes to "set it up for you" by itself; someone who already studies is offered it once.
// Invitations and library links never land here first, so they are finished before it
export const OnboardingPrompt: FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { onboardingData } = useOnboarding();
  const { markOnboarding, markIsPending } = useOnboardingActions();

  const showFlow = !!onboardingData?.enabled && onboardingData.showFlow;
  useEffect(() => {
    if (showFlow) router.replace("/onboarding");
  }, [showFlow, router]);

  if (!onboardingData?.enabled || !onboardingData.showCard) return null;

  return (
    <aside className="relative flex w-full max-w-2xl items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/40">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-xl text-white">
        <LuSparkles aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2 pr-8">
        <h2 className="text-base! font-semibold!">{t("onboarding.card.title")}</h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">{t("onboarding.card.text")}</p>
        <Button asChild size="sm" className="self-start bg-emerald-600 text-white hover:bg-emerald-700">
          <Link href="/onboarding">{t("onboarding.card.start")}</Link>
        </Button>
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("onboarding.card.close")}
        title={t("onboarding.card.close")}
        disabled={markIsPending}
        onClick={() => markOnboarding("dismiss-card").catch(() => undefined)}
        className="absolute top-2 right-2 size-11"
      >
        <LuX aria-hidden />
      </Button>
    </aside>
  );
};
