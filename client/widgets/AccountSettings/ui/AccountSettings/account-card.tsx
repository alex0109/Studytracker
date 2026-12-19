"use client";

import { FC } from "react";
import { Skeleton } from "@/shared/radix-ui";
import { useSession } from "@/shared/context";
import { useProfile } from "@/entities/profile";
import { useAiUsage } from "@/entities/ai";
import { SignOutButton } from "@/features/account/sign-out";
import { PLAN_LOOK } from "../../lib/plan-look";

// Who is signed in, at the top of the page: the name others see, the address, the plan, and signing out
export const AccountCard: FC = () => {
  const { user } = useSession();
  const { profileData } = useProfile();
  const { aiUsageData } = useAiUsage();

  const email = user?.email ?? "";
  const name = profileData?.nickname?.trim() || email.split("@")[0];
  const initial = (name || "?").charAt(0).toLocaleUpperCase();
  const tier = aiUsageData?.tier;
  const look = tier ? PLAN_LOOK[tier] : undefined;

  return (
    <div className="flex flex-col rounded-2xl border border-neutral-200 bg-white sm:flex-row sm:items-center sm:gap-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex min-w-0 flex-1 items-center gap-3.5 p-4 sm:p-0">
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-emerald-400 to-sky-500 text-2xl font-semibold text-white shadow-sm ring-4 ring-emerald-50 dark:ring-emerald-950/60"
        >
          {profileData ? initial : ""}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          {profileData ? (
            <p className="truncate text-lg font-semibold text-neutral-900 dark:text-neutral-50">{name}</p>
          ) : (
            <Skeleton className="h-6 w-32 rounded-md" />
          )}
          <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">{email}</p>
          {tier && look && (
            <span
              className={`mt-1 inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${look.badge}`}
            >
              <look.icon aria-hidden />
              {tier}
            </span>
          )}
        </div>
      </div>
      {/* A quiet line along the bottom on a phone, as in a phone's own settings; a button beside the name above that */}
      <SignOutButton
        variant="row"
        className="rounded-b-2xl border-t border-neutral-100 transition-colors hover:bg-red-50 sm:hidden dark:border-neutral-800 dark:hover:bg-red-950/30"
      />
      <SignOutButton className="hidden sm:inline-flex" />
    </div>
  );
};
