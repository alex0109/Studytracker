"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { countWords, essayKeys, IEssay, IEssayDraft, IEssayDraftConflict, saveEssayDraft } from "@/entities/essay";
import { clearBackup, readBackup, writeBackup } from "../lib/draft-backup";

// locked: exam mode with locking, the time is up and the server takes no more changes
export type DraftSaveState = "saved" | "unsaved" | "saving" | "offline" | "conflict" | "locked";

const SAVE_DELAY_MS = 1000;
const RETRY_MS = 15000;

// The text being written, saved a second after typing stops and when the field loses focus. Every save sends the
// version it was typed on: when another tab saved in between, the server refuses and the user chooses. Until the
// server has it, the text also waits in this browser
export const useEssayAutosave = (essayId: string, draft: IEssayDraft) => {
  const { token } = useSession();
  const queryClient = useQueryClient();
  const editable = !draft.submittedAt;

  // A copy left in this browser that the server never got wins over the server's older text
  const [initial] = useState(() => {
    const backup = editable && typeof window !== "undefined" ? readBackup(draft.id) : null;
    const newer =
      !!backup &&
      backup.text !== draft.text &&
      backup.version >= draft.version &&
      backup.savedAt > Date.parse(draft.updatedAt);
    return { text: newer ? backup!.text : draft.text, restored: newer };
  });

  const [text, setTextState] = useState(initial.text);
  const [state, setState] = useState<DraftSaveState>(initial.restored ? "unsaved" : "saved");
  const [conflict, setConflict] = useState<IEssayDraftConflict | null>(null);

  const textRef = useRef(initial.text);
  const savedTextRef = useRef(draft.text);
  const versionRef = useRef(draft.version);
  const conflictRef = useRef<IEssayDraftConflict | null>(null);
  const lockedRef = useRef(false);
  const inFlight = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveRef = useRef<() => Promise<void>>(async () => {});

  const save = useCallback(async () => {
    if (!editable || inFlight.current || conflictRef.current || lockedRef.current) return;

    const sending = textRef.current;
    if (sending === savedTextRef.current) {
      setState("saved");
      return;
    }

    inFlight.current = true;
    setState("saving");
    try {
      const result = await saveEssayDraft(token, essayId, draft.id, sending, versionRef.current);

      if ("locked" in result) {
        lockedRef.current = true;
        setState("locked");
        return;
      }

      if ("conflict" in result) {
        conflictRef.current = result.conflict;
        setConflict(result.conflict);
        setState("conflict");
        return;
      }

      versionRef.current = result.saved.version;
      savedTextRef.current = sending;
      // The cached essay follows, so opening it again starts from what the server has
      queryClient.setQueryData<IEssay>(essayKeys.detail(essayId), (old) =>
        old && old.draft.id === draft.id
          ? {
              ...old,
              draft: {
                ...old.draft,
                text: sending,
                version: result.saved.version,
                wordCount: result.saved.wordCount,
                updatedAt: result.saved.updatedAt,
              },
            }
          : old,
      );

      if (textRef.current === sending) {
        clearBackup(draft.id);
        setState("saved");
      } else {
        // Typed on while the save ran: the rest goes out next
        setState("unsaved");
        timer.current = setTimeout(() => void saveRef.current(), SAVE_DELAY_MS);
      }
    } catch {
      // No connection or a server error: the text waits here and goes out on the next try
      setState("offline");
    } finally {
      inFlight.current = false;
    }
  }, [draft.id, editable, essayId, queryClient, token]);

  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const setText = useCallback(
    (value: string) => {
      if (!editable || lockedRef.current) return;
      textRef.current = value;
      setTextState(value);
      writeBackup(draft.id, { text: value, version: versionRef.current, savedAt: Date.now() });
      if (conflictRef.current) return;

      setState("unsaved");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void saveRef.current(), SAVE_DELAY_MS);
    },
    [draft.id, editable],
  );

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    void saveRef.current();
  }, []);

  // The user's text goes over the server's: saved again on top of the version the server has now
  const keepMine = useCallback(() => {
    if (!conflictRef.current) return;
    versionRef.current = conflictRef.current.version;
    savedTextRef.current = conflictRef.current.text;
    conflictRef.current = null;
    setConflict(null);
    void saveRef.current();
  }, []);

  // The server's text replaces what is in this tab
  const takeTheirs = useCallback(() => {
    const theirs = conflictRef.current;
    if (!theirs) return;
    textRef.current = theirs.text;
    savedTextRef.current = theirs.text;
    versionRef.current = theirs.version;
    conflictRef.current = null;
    setConflict(null);
    setTextState(theirs.text);
    clearBackup(draft.id);
    setState("saved");
  }, [draft.id]);

  // Resolves once the server has the text as it is now; false when it can't get there (conflict, no connection)
  const whenSaved = useCallback(async () => {
    flush();
    const started = Date.now();
    while (Date.now() - started < 8000) {
      if (conflictRef.current) return false;
      // Locked at the end of an exam: what the server has is what gets reviewed
      if (lockedRef.current) return true;
      if (!inFlight.current && textRef.current === savedTextRef.current) return true;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return false;
  }, [flush]);

  // A save that failed is tried again when the connection is back, and every few seconds
  useEffect(() => {
    if (state !== "offline") return;
    const retry = setInterval(() => void saveRef.current(), RETRY_MS);
    const online = () => void saveRef.current();
    window.addEventListener("online", online);
    return () => {
      clearInterval(retry);
      window.removeEventListener("online", online);
    };
  }, [state]);

  // Leaving with text the server does not have yet asks first; the browser copy is there either way
  useEffect(() => {
    if (state === "saved" || state === "conflict" || state === "locked") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state]);

  // Leaving the page within the second after typing still sends the last words
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (textRef.current !== savedTextRef.current) void saveRef.current();
    },
    [],
  );

  return {
    text,
    setText,
    flush,
    whenSaved,
    state,
    conflict,
    keepMine,
    takeTheirs,
    editable,
    restored: initial.restored,
    wordCount: countWords(text),
  };
};
