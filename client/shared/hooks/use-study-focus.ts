"use client";

import { useEffect, useSyncExternalStore } from "react";

// Whether a test, flashcards or another study session is on screen. The session marks itself; anything that
// could distract (Stuart's random moves and his questions) waits until it ends
let sessions = 0;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useStudyFocus = () =>
  useSyncExternalStore(
    subscribe,
    () => sessions > 0,
    () => false,
  );

// Call in a study session; `active` false lets a component keep the hook while the session isn't running
export const useMarkStudyFocus = (active = true) => {
  useEffect(() => {
    if (!active) return;
    sessions += 1;
    notify();
    return () => {
      sessions -= 1;
      notify();
    };
  }, [active]);
};
