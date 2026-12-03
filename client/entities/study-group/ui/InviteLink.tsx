"use client";

import { FC, useState } from "react";
import { LuCheck, LuCopy, LuSend } from "react-icons/lu";
import { Button, toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { buildInviteUrl, telegramShareUrl } from "../lib";

interface InviteLinkProps {
  inviteToken: string;
  groupName: string;
}

// The link to a group with its two ways out: copy it, or pick a Telegram chat for it
export const InviteLink: FC<InviteLinkProps> = ({ inviteToken, groupName }) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const url = buildInviteUrl(inviteToken);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: `❌${t("toasts.copyFailed")}`, variant: "error" });
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        readOnly
        value={url}
        aria-label={t("groups.invite.link")}
        onFocus={(event) => event.currentTarget.select()}
        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-700 outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
      />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={copy}>
          {copied ? <LuCheck aria-hidden /> : <LuCopy aria-hidden />}
          {copied ? t("groups.invite.copied") : t("groups.invite.copy")}
        </Button>
        <Button asChild className="bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500">
          <a href={telegramShareUrl(url, t("groups.invite.shareText", { name: groupName }))} target="_blank" rel="noopener noreferrer">
            <LuSend aria-hidden /> Telegram
          </a>
        </Button>
      </div>
    </div>
  );
};
