"use client";

import { FC, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LuCircleCheck, LuSend, LuTriangleAlert } from "react-icons/lu";
import { ITelegramStatus, notificationKeys } from "@/entities/notification";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { Spinner } from "@/shared/ui";
import { useTelegramConnect, useTelegramUnlink } from "../hooks/useTelegramConnect";

interface TelegramConnectProps {
  status: ITelegramStatus;
  // True while the card waits for Start in the bot, so the state is asked again every few seconds
  onWaitingChange: (waiting: boolean) => void;
}

// One row under the reminders: connect, the state, disconnect. Which reminders go there is chosen above
export const TelegramConnect: FC<TelegramConnectProps> = ({ status, onWaitingChange }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { connect, telegramLink, connectIsPending, stopWaiting } = useTelegramConnect();
  const { unlink, unlinkIsPending } = useTelegramUnlink();

  const waiting = !!telegramLink && (!status.connected || status.blocked);

  useEffect(() => onWaitingChange(waiting), [waiting, onWaitingChange]);

  // Connecting turned the usual reminders on: the switches above show it
  useEffect(() => {
    if (telegramLink && status.connected && !status.blocked) {
      stopWaiting();
      queryClient.invalidateQueries({ queryKey: notificationKeys.settings() });
    }
  }, [telegramLink, status.connected, status.blocked, stopWaiting, queryClient]);

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-neutral-50 p-4 dark:bg-neutral-800/50">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            <LuSend aria-hidden />
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">Telegram</span>
            {status.connected && !status.blocked ? (
              <span className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                <LuCircleCheck aria-hidden /> {t("digest.telegram.connected")}
              </span>
            ) : (
              <span className="text-xs text-neutral-500">{t("digest.telegram.text")}</span>
            )}
          </span>
        </span>

        {status.connected && !status.blocked ? (
          <Button variant="ghost" size="sm" disabled={unlinkIsPending} onClick={unlink}>
            {unlinkIsPending && <Spinner />}
            {t("digest.telegram.disconnect")}
          </Button>
        ) : (
          <Button size="sm" disabled={connectIsPending} onClick={connect} className="bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500">
            {connectIsPending ? <Spinner /> : <LuSend aria-hidden />}
            {t(status.blocked ? "digest.telegram.reopen" : "digest.telegram.connect")}
          </Button>
        )}
      </div>

      {status.blocked && !waiting && (
        <p className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400">
          <LuTriangleAlert aria-hidden className="mt-0.5 shrink-0" /> {t("digest.telegram.blocked")}
        </p>
      )}

      {waiting && telegramLink && (
        <p className="text-xs text-neutral-600 dark:text-neutral-300" aria-live="polite">
          {t("digest.telegram.waiting")}{" "}
          <a href={telegramLink} target="_blank" rel="noopener noreferrer" className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-400">
            {t("digest.telegram.openBot")}
          </a>
        </p>
      )}
    </div>
  );
};
