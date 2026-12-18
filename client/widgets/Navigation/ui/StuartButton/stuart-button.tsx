"use client";

import { FC, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { StuartSprite, useStuartMascot } from "@/entities/stuart";
import {
  StuartInvitationBubble,
  useStuartInitiative,
} from "@/features/stuart/initiative";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

const STUART_PATH = "/stuart";

// Stuart in the bar: opens the chat with him; at night he sleeps, and the first tap only wakes him
export const StuartButton: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const inChat = pathname === STUART_PATH;
  const invitation = useStuartInitiative(!inChat);
  // Reviews waiting get a "!", a plain "how are you?" a "?"
  const attention = invitation.initiative
    ? invitation.initiative.opener === "due"
      ? "exclamation"
      : "question"
    : null;
  const mascot = useStuartMascot({ mode: "nav", attention });
  const box = "flex size-11 shrink-0 items-center justify-center";
  const button = useRef<HTMLButtonElement>(null);

  // In the chat he sits on the input instead; his place stays, so nothing in the bar moves
  if (inChat) return <span aria-hidden className={cn(box, className)} />;

  const prefetch = () => router.prefetch(STUART_PATH);
  const dismiss = () => {
    // He shrugs it off first, then the sign goes
    mascot.dismiss();
    invitation.dismiss();
  };
  const open = () => {
    if (mascot.asleep) mascot.wake();
    else if (invitation.initiative) invitation.accept();
    else router.push(STUART_PATH);
  };

  return (
    <span className={className}>
      <button
        ref={button}
        type="button"
        aria-label={mascot.asleep ? t("stuart.wake") : t("stuart.open")}
        aria-describedby={
          invitation.initiative ? "stuart-invitation" : undefined
        }
        onClick={open}
        onPointerEnter={(event) => {
          prefetch();
          mascot.hover.onPointerEnter(event);
        }}
        onPointerLeave={mascot.hover.onPointerLeave}
        onFocus={prefetch}
        className={cn(
          box,
          "rounded-full outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:focus-visible:ring-neutral-500",
        )}
      >
        <StuartSprite play={mascot.play} onEnd={mascot.onEnd} />
      </button>
      {invitation.initiative && (
        <StuartInvitationBubble
          initiative={invitation.initiative}
          anchor={button}
          onAccept={invitation.accept}
          onDismiss={dismiss}
        />
      )}
    </span>
  );
};
