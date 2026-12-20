"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/shared/context";
import { useStudyFocus } from "@/shared/hooks";
import {
  answerStuartInitiative,
  claimStuartInitiative,
  stuartInvitation,
  useStuartInvitation,
} from "@/entities/stuart";

// He asks a while after the page opens, not the moment it loads
const ASK_AFTER_MS = 20_000;
// The server decides; this only saves a request at hours it would say no anyway
const DAY_FROM_HOUR = 9;
const DAY_TO_HOUR = 21;
// Asked once in this tab today: a reload doesn't ask the server again
const ASKED_ON_KEY = "stuart-invitation-asked-on";

const localDay = () => new Date().toLocaleDateString("sv-SE");

// Stuart's invitation in the bar. `enabled` is false where he shouldn't ask, e.g. in the chat itself
export const useStuartInitiative = (enabled: boolean) => {
  const { token, user } = useSession();
  const router = useRouter();
  const studying = useStudyFocus();
  const invitation = useStuartInvitation();
  const signedIn = !!token && !!user && !user.is_anonymous;

  useEffect(() => {
    if (!enabled || !signedIn || studying || stuartInvitation.get()) return;
    const hour = new Date().getHours();
    if (hour < DAY_FROM_HOUR || hour >= DAY_TO_HOUR) return;
    if (sessionStorage.getItem(ASKED_ON_KEY) === localDay()) return;

    let timer = 0;
    const ask = async () => {
      // A tab nobody looks at waits for its turn
      if (document.hidden) {
        timer = window.setTimeout(ask, ASK_AFTER_MS);
        return;
      }
      sessionStorage.setItem(ASKED_ON_KEY, localDay());
      try {
        const initiative = await claimStuartInitiative(
          token,
          Intl.DateTimeFormat().resolvedOptions().timeZone,
        );
        // Kept even if the bar went away meanwhile: the server has already used up today's invitation
        if (initiative) stuartInvitation.set({ initiative, status: "open" });
      } catch {
        // Quiet: an invitation is never worth an error
      }
    };
    timer = window.setTimeout(ask, ASK_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [enabled, signedIn, studying, token]);

  const accept = useCallback(() => {
    const current = stuartInvitation.get();
    if (!current) return;
    stuartInvitation.set({ ...current, status: "accepted" });
    answerStuartInitiative(token, true).catch(() => undefined);
    // His invitation is about studying today, so it goes to the Today page, not the chat
    router.push("/app");
  }, [router, token]);

  const dismiss = useCallback(() => {
    const current = stuartInvitation.get();
    if (!current) return;
    stuartInvitation.set({ ...current, status: "dismissed" });
    answerStuartInitiative(token, false).catch(() => undefined);
  }, [token]);

  return {
    // Shown only while it waits for an answer, and never over a study session
    initiative:
      invitation?.status === "open" && !studying ? invitation.initiative : null,
    accept,
    dismiss,
  };
};
