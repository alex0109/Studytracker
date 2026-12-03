"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { toast } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { createTelegramLink, notificationKeys, unlinkTelegram } from "@/entities/notification";

// The bot opens in a new tab with a one-time link; the card waits until the user pressed Start there
export const useTelegramConnect = () => {
  const { t } = useTranslation();
  const { token, user } = useSession();
  const [link, setLink] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => createTelegramLink(token),
    onError: (error) => {
      logExceptionError(error, { section: "telegram/link", userID: user?.id });
      toast({ title: `❌${t("digest.telegram.error")}`, variant: "error" });
    },
  });

  const connect = () => {
    // Opened at the click itself, or the browser blocks it as a popup; the address follows
    const tab = window.open("", "_blank");
    mutation.mutate(undefined, {
      onSuccess: ({ url }) => {
        setLink(url);
        if (tab) {
          tab.opener = null;
          tab.location.href = url;
        }
      },
      onError: () => tab?.close(),
    });
  };

  return {
    connect,
    // Shown while waiting, for when the new tab didn't open
    telegramLink: link,
    connectIsPending: mutation.isPending,
    stopWaiting: () => setLink(null),
  };
};

export const useTelegramUnlink = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();

  const mutation = useMutation({
    mutationFn: () => unlinkTelegram(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.telegram() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.settings() });
      toast({ title: `✅${t("digest.telegram.disconnected")}`, variant: "success" });
    },
    onError: (error) => {
      logExceptionError(error, { section: "telegram/unlink", userID: user?.id });
      toast({ title: `❌${t("digest.telegram.error")}`, variant: "error" });
    },
  });

  return {
    unlink: () => mutation.mutate(),
    unlinkIsPending: mutation.isPending,
  };
};
