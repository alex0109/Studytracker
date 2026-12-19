"use client";

import { FC } from "react";
import Link from "next/link";
import { LuArrowRight, LuCalendarClock, LuCoins } from "react-icons/lu";
import { Button, Skeleton } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { cn, formatDate } from "@/shared/lib";
import { useAiUsage } from "@/entities/ai";
import { useBillingStatus } from "@/entities/billing";
import { PLAN_LOOK } from "../../lib/plan-look";
import { AccountSection } from "./account-section";

const TONE = { Free: "neutral", Plus: "emerald", Duo: "violet", Pro: "amber" } as const;

// The plan in a few lines; everything about quotas and paying stays on the plan page
export const PlanSummary: FC = () => {
  const { t, i18n } = useTranslation();
  const { aiUsageData } = useAiUsage();
  const { billingData } = useBillingStatus();

  if (!aiUsageData) return <Skeleton className="h-40 w-full rounded-2xl" />;

  const tier = aiUsageData.tier;
  const look = PLAN_LOOK[tier] ?? PLAN_LOOK.Free;
  const date = (value: string | null) => (value ? formatDate(value, i18n.language) : "—");

  // The same wording as the plan page: when it ends or renews, or what went wrong with paying
  const status =
    billingData?.status && tier !== "Free"
      ? billingData.cancelAtPeriodEnd || billingData.status === "Canceled"
        ? t("billing.endsOn", { date: date(billingData.currentPeriodEnd) })
        : billingData.status === "PastDue"
          ? t("billing.pastDue")
          : billingData.status === "Trialing" && billingData.trialEndsAt
            ? t("billing.trialUntil", { date: date(billingData.trialEndsAt) })
            : billingData.currentPeriodEnd
              ? t("billing.activeUntil", { date: date(billingData.currentPeriodEnd) })
              : t("billing.activeNoEnd")
      : null;
  const offerPlans = tier === "Free" && !!billingData?.checkoutAvailable;

  return (
    <AccountSection
      title={tier}
      subtitle={t(`billing.page.tiers.${tier}`)}
      icon={<look.icon />}
      tone={TONE[tier] ?? "neutral"}
    >
      <ul className="flex flex-col gap-2 text-sm text-neutral-600 dark:text-neutral-300">
        {status && (
          <li
            className={cn(
              "flex items-center gap-2",
              billingData?.status === "PastDue" && "text-amber-700 dark:text-amber-400",
            )}
          >
            <LuCalendarClock aria-hidden className="shrink-0 text-neutral-400" />
            {status}
          </li>
        )}
        <li className="flex items-center gap-2">
          <LuCoins aria-hidden className="shrink-0 text-neutral-400" />
          {t("account.settings.credits", { count: aiUsageData.creditBalance })}
        </li>
      </ul>
      <div className="flex flex-col gap-2 sm:flex-row">
        {offerPlans && (
          <Button asChild>
            <Link href="/limits#plans">
              {t("billing.page.seePlans")} <LuArrowRight aria-hidden />
            </Link>
          </Button>
        )}
        <Button asChild variant="outline">
          <Link href="/limits">{t("account.settings.planLink")}</Link>
        </Button>
      </div>
    </AccountSection>
  );
};
