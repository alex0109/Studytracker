"use client";

import { useSyncExternalStore } from "react";
import { getExhaustedFeatures, useAiUsage } from "@/entities/ai";

const KEY = "studytracker:limit-alert-hidden";
const EVENT = "limit-alert-hidden";

// Where storage is blocked, hiding lasts until the page is closed
let hiddenInMemory: string | null = null;

const read = () => {
  try {
    return window.localStorage.getItem(KEY) ?? hiddenInMemory;
  } catch {
    return hiddenInMemory;
  }
};

const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

const hideSignature = (signature: string) => {
  hiddenInMemory = signature;
  try {
    window.localStorage.setItem(KEY, signature);
  } catch {
    // Kept in memory instead
  }
  window.dispatchEvent(new Event(EVENT));
};

// Which AI limits are used up, for the note under the account icon and the mark next to "Plan".
// The note can be hidden; it comes back when another limit runs out or a new period starts,
// while the mark stays as long as something is used up
export const useLimitAlert = () => {
  const { aiUsageData } = useAiUsage();
  const exhausted = getExhaustedFeatures(aiUsageData);
  // A spent trial never renews, so it doesn't carry the period
  const signature = exhausted
    .map((item) => `${item.feature}:${item.limit > 0 ? aiUsageData?.resetsAt : "trial"}`)
    .sort()
    .join("|");
  const hidden = useSyncExternalStore(subscribe, read, () => null);

  const hide = () => hideSignature(signature);

  return {
    exhausted,
    isExhausted: exhausted.length > 0,
    showNotice: exhausted.length > 0 && hidden !== signature,
    // Only when every used-up limit is a period's quota: a spent trial doesn't come back
    resetsAt: exhausted.every((item) => item.limit > 0) ? aiUsageData?.resetsAt : undefined,
    hide,
  };
};
