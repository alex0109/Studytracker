"use client";

import { useEffect } from "react";

// How long a deep link keeps its target in view while the forms above it load
const SETTLE_MS = 3000;
const USER_SCROLL = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

// Links such as /account#reminders (from emails and the bot) land before the forms above have data, and as
// they fill in they push the target down the page. Keep it in place until the page settles or the person scrolls
export const useHashLanding = () => {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    const pin = () => document.getElementById(id)?.scrollIntoView({ block: "start" });
    const observer = new ResizeObserver(pin);
    const stop = () => {
      observer.disconnect();
      clearTimeout(timer);
      USER_SCROLL.forEach((type) => window.removeEventListener(type, stop));
    };
    const timer = setTimeout(stop, SETTLE_MS);

    observer.observe(document.body);
    USER_SCROLL.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    return stop;
  }, []);
};
