"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { aiDenialOf, aiKeys, isAiDenialHandled } from "@/entities/ai";
import {
  endStuartConversation,
  getStuartState,
  sendStuartMessage,
  startStuartConversation,
  StuartRefusal,
  IStuartInitiative,
  StuartReplyEvent,
  stuartInvitation,
  stuartKeys,
} from "@/entities/stuart";

export interface StuartCard {
  // The conversation the card belongs to: it can only be added while that one lives
  conversationId: string;
  proposalId: string;
  word: string;
  translation: string;
}

export type StuartNoticeCode =
  | "guarded"
  | "declined"
  | "too_long"
  | "resting"
  | "timeout"
  | "expired"
  | "turns"
  | "rateLimit"
  | "quota"
  | "failed"
  | "unavailable";

export type ChatItem =
  | { id: number; role: "user"; text: string }
  | {
      id: number;
      role: "stuart";
      text: string;
      streaming: boolean;
      cards: StuartCard[];
      notice?: StuartNoticeCode;
      warning?: boolean;
      // The message to send again when this reply failed for a reason worth retrying
      retry?: string;
    }
  | { id: number; role: "notice"; code: StuartNoticeCode };

export interface StuartLock {
  // Until when no new conversation can start
  until: string;
  reason: "closed" | "cooldown" | "blocked";
}

const refusalOf = (error: unknown): StuartRefusal | undefined =>
  isAxiosError(error)
    ? (error.response?.data as { code?: StuartRefusal } | undefined)?.code
    : undefined;
const untilOf = (error: unknown): string | undefined =>
  isAxiosError(error)
    ? (error.response?.data as { until?: string } | undefined)?.until
    : undefined;

// The chat with Stuart, kept in this tab only: the server holds the history for the model, the page holds what
// was shown. Leaving the page or starting over ends the conversation on the server too
export const useStuartChat = () => {
  const { token } = useSession();
  const queryClient = useQueryClient();
  const state = useQuery({
    queryKey: stuartKeys.state,
    queryFn: () => getStuartState(token),
    enabled: !!token,
  });

  const [items, setItems] = useState<ChatItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [lock, setLock] = useState<StuartLock | null>(null);
  const [turnsLeft, setTurnsLeft] = useState<number | null>(null);
  const [paidWithCredits, setPaidWithCredits] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  // Opened from Stuart's invitation: his first line, from our template, starts the chat
  const [opener, setOpener] = useState<IStuartInitiative | null>(() => {
    const invitation = stuartInvitation.get();
    return invitation?.status === "accepted" ? invitation.initiative : null;
  });
  const invited = useRef(opener !== null);

  const conversation = useRef<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const nextId = useRef(0);
  const credits = useRef(false);
  const tokenRef = useRef(token);
  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  // The invitation is used once: back in the bar it doesn't show again
  useEffect(() => {
    const invitation = stuartInvitation.get();
    if (opener && invitation?.status === "accepted")
      stuartInvitation.set({ ...invitation, status: "used" });
  }, [opener]);

  const setConversation = (id: string | null) => {
    conversation.current = id;
    setConversationId(id);
  };

  // A blocked or cooling-down account shows it before anything is typed
  const serverLock: StuartLock | null = state.data?.blockedUntil
    ? { until: state.data.blockedUntil, reason: "blocked" }
    : state.data?.cooldownUntil
      ? { until: state.data.cooldownUntil, reason: "cooldown" }
      : null;
  const activeLock = lock ?? serverLock;

  // The lock lifts by itself when its time comes
  useEffect(() => {
    if (!activeLock) return;
    const left = new Date(activeLock.until).getTime() - Date.now();
    const timer = window.setTimeout(
      () => {
        setLock(null);
        queryClient.invalidateQueries({ queryKey: stuartKeys.state });
      },
      Math.max(0, Math.min(left, 2_147_000_000)) + 500,
    );
    return () => window.clearTimeout(timer);
  }, [activeLock, queryClient]);

  // Leaving the page: the reply stops and the server forgets the conversation now, not in 30 minutes
  useEffect(
    () => () => {
      abort.current?.abort();
      if (conversation.current)
        endStuartConversation(tokenRef.current, conversation.current).catch(
          () => undefined,
        );
    },
    [],
  );

  const updateLast = (
    change: (
      item: Extract<ChatItem, { role: "stuart" }>,
    ) => Extract<ChatItem, { role: "stuart" }>,
  ) =>
    setItems((current) => {
      const index = current.findLastIndex((item) => item.role === "stuart");
      if (index === -1) return current;
      const next = [...current];
      next[index] = change(
        current[index] as Extract<ChatItem, { role: "stuart" }>,
      );
      return next;
    });

  const onEvent = (event: StuartReplyEvent) => {
    switch (event.type) {
      case "delta":
        updateLast((item) => ({ ...item, text: item.text + event.text }));
        break;
      case "replace":
        // What was shown must not stay on screen
        updateLast((item) => ({ ...item, text: "", notice: event.code }));
        break;
      case "error":
        updateLast((item) => ({ ...item, notice: event.code }));
        break;
      case "word_card": {
        const card = {
          conversationId: conversation.current ?? "",
          proposalId: event.proposalId,
          word: event.word,
          translation: event.translation,
        };
        updateLast((item) => ({ ...item, cards: [...item.cards, card] }));
        break;
      }
      case "warning":
        updateLast((item) => ({ ...item, warning: true }));
        break;
      case "closed":
        setConversation(null);
        setLock(
          event.blockedUntil
            ? { until: event.blockedUntil, reason: "blocked" }
            : { until: event.cooldownUntil, reason: "closed" },
        );
        break;
      case "done":
        setTurnsLeft(event.turnsLeft);
        break;
    }
  };

  const ensureConversation = async () => {
    if (conversation.current) return conversation.current;
    const started = await startStuartConversation(
      token,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      invited.current,
    );
    invited.current = false;
    setConversation(started.id);
    return started.id;
  };

  const send = useCallback(
    async (text: string, materialId: string | null) => {
      const message = text.trim();
      if (!message || busy || activeLock) return;

      const userId = nextId.current++;
      const replyId = nextId.current++;
      setItems((current) => [
        ...current,
        { id: userId, role: "user", text: message },
        { id: replyId, role: "stuart", text: "", streaming: true, cards: [] },
      ]);
      setBusy(true);
      const controller = new AbortController();
      abort.current = controller;

      const finish = (
        change: Partial<Extract<ChatItem, { role: "stuart" }>> = {},
      ) => updateLast((item) => ({ ...item, streaming: false, ...change }));

      // An expired conversation is replaced once, quietly, and the message goes again
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const id = await ensureConversation();
          const { paidWithCredits: paid } = await sendStuartMessage(
            token,
            id,
            { text: message, materialId },
            onEvent,
            { signal: controller.signal, useCredits: credits.current },
          );
          if (paid) {
            credits.current = true;
            setPaidWithCredits(true);
          }
          finish();
          break;
        } catch (error) {
          if (controller.signal.aborted) {
            finish();
            break;
          }

          const status = isAxiosError(error)
            ? error.response?.status
            : undefined;
          const refusal = refusalOf(error);
          if (status === 404 && refusal === "expired" && attempt === 0) {
            setConversation(null);
            setTurnsLeft(null);
            setItems((current) => [
              ...current.slice(0, -2),
              { id: nextId.current++, role: "notice", code: "expired" },
              ...current.slice(-2),
            ]);
            continue;
          }

          if (refusal === "cooldown" || refusal === "blocked") {
            setItems((current) => current.slice(0, -1));
            setLock({
              until: untilOf(error) ?? new Date().toISOString(),
              reason: refusal,
            });
          } else if (refusal === "turns") {
            setItems((current) => [
              ...current.slice(0, -1),
              { id: nextId.current++, role: "notice", code: "turns" },
            ]);
          } else if (aiDenialOf(error)) {
            // The upsell window already explained it; after closing it, a short line stays here
            setItems((current) => [
              ...current.slice(0, -1),
              ...(isAiDenialHandled(error)
                ? [
                    {
                      id: nextId.current++,
                      role: "notice" as const,
                      code: "quota" as const,
                    },
                  ]
                : []),
            ]);
          } else if (status === 429) {
            finish({ notice: "rateLimit", retry: message });
          } else if (refusal === "disabled" || status === 503) {
            finish({ notice: "unavailable" });
          } else {
            finish({ notice: "failed", retry: message });
          }
          break;
        }
      }

      abort.current = null;
      setBusy(false);
      queryClient.invalidateQueries({ queryKey: aiKeys.usage() });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refs and setters are stable
    [busy, activeLock, token, queryClient],
  );

  const stop = useCallback(() => abort.current?.abort(), []);

  const reset = useCallback(() => {
    abort.current?.abort();
    if (conversation.current)
      endStuartConversation(token, conversation.current).catch(() => undefined);
    setConversation(null);
    setItems([]);
    setOpener(null);
    invited.current = false;
    setTurnsLeft(null);
    if (lock?.reason === "closed" && new Date(lock.until) <= new Date())
      setLock(null);
  }, [token, lock]);

  return {
    items,
    opener,
    busy,
    lock: activeLock,
    turnsLeft,
    paidWithCredits,
    conversationId,
    available: state.data?.available ?? true,
    loading: state.isPending,
    maxInputChars: state.data?.maxInputChars ?? 1000,
    send,
    stop,
    reset,
  };
};
