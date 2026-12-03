"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { LuLink2Off, LuUsers } from "react-icons/lu";
import { groupErrorCode, useGroupInvitePreview } from "@/entities/study-group";
import { useProfile } from "@/entities/profile";
import { useSession } from "@/shared/context";
import { useRequireAuth } from "@/shared/hooks";
import { routes } from "@/shared/config";
import { Button, Skeleton } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { Spinner } from "@/shared/ui";
import { useGroupJoin } from "../model/useGroupJoin";

// The page an invite link opens: what the group is, what joining shares, and one button
export const JoinGroupCard: FC<{ inviteToken: string }> = ({ inviteToken }) => {
  const { t } = useTranslation();
  const { user } = useSession();
  const requireAuth = useRequireAuth();
  const { profileData } = useProfile();
  const { inviteData, inviteIsPending, inviteError } = useGroupInvitePreview(inviteToken);
  const { join, joinIsPending, joinError } = useGroupJoin(inviteToken);
  const [nickname, setNickname] = useState("");

  const needsNickname = !!user && !!profileData && !profileData.nickname;
  const refusal = groupErrorCode(joinError);

  if (inviteIsPending) {
    return (
      <Card>
        <Skeleton className="mx-auto h-8 w-56" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="mx-auto h-11 w-40" />
      </Card>
    );
  }

  // Unknown, replaced or ended: the link simply doesn't work any more
  if (!inviteData || refusal === "not_found") {
    return (
      <Card>
        <LuLink2Off aria-hidden className="mx-auto size-10 text-neutral-400" />
        <h1 className="text-center text-xl font-semibold text-neutral-900 dark:text-neutral-50">
          {t(inviteError ? "groups.join.errorTitle" : "groups.join.inactiveTitle")}
        </h1>
        <p className="text-center text-sm text-neutral-500">{t(inviteError ? "groups.join.errorText" : "groups.join.inactiveText")}</p>
        <Button asChild size="lg" variant="outline" className="mx-auto">
          <Link href={routes.home}>{t("errors.goHome")}</Link>
        </Button>
      </Card>
    );
  }

  const blocked = refusal === "removed" || refusal === "full" || inviteData.isFull;

  return (
    <Card>
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-100 text-xl text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
        <LuUsers aria-hidden />
      </span>
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-sm text-neutral-500">{t("groups.join.invited")}</span>
        <h1 className="text-2xl font-semibold break-words text-neutral-900 dark:text-neutral-50">{inviteData.groupName}</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">
          {inviteData.materialTitle} · {t("groups.members", { count: inviteData.memberCount })}
        </p>
      </div>

      {blocked ? (
        <p className="rounded-xl bg-amber-50 p-3 text-center text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          {t(refusal === "removed" ? "groups.join.removed" : "groups.join.full")}
        </p>
      ) : (
        <>
          {needsNickname && (
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">{t("groups.nickname.label")}</span>
              <input
                value={nickname}
                maxLength={40}
                autoComplete="nickname"
                onChange={(event) => setNickname(event.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/15 dark:border-neutral-700 dark:bg-neutral-900"
              />
              <span className={refusal === null && joinError ? "text-xs text-red-600 dark:text-red-400" : "text-xs text-neutral-500"}>
                {refusal === null && joinError ? t("groups.nickname.invalid") : t("groups.nickname.hint")}
              </span>
            </label>
          )}

          <Button
            size="lg"
            className="mx-auto w-full bg-emerald-600 text-white hover:bg-emerald-700 sm:w-auto dark:bg-emerald-600 dark:hover:bg-emerald-500"
            disabled={joinIsPending || (needsNickname && nickname.trim().length < 2)}
            onClick={() => requireAuth(() => join(needsNickname ? nickname.trim() : undefined))}
          >
            {joinIsPending && <Spinner />}
            {t(user ? "groups.join.submit" : "groups.join.signIn")}
          </Button>
          <p className="text-center text-xs text-neutral-500">{t("groups.join.consent")}</p>
        </>
      )}
    </Card>
  );
};

const Card: FC<{ children: React.ReactNode }> = ({ children }) => (
  <section className="mx-auto mt-10 flex w-full max-w-md flex-col gap-5 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
    {children}
  </section>
);
