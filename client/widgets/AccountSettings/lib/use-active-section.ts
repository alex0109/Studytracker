"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// A jump from the menu holds the highlight until the scroll ends; this long at most, for browsers without scrollend
const JUMP_MS = 2000;

// The section being read: the last one whose heading has passed under the sticky bars. At the very bottom
// of the page it is the last one, even when it is too short to reach the top
export const useActiveSection = (ids: readonly string[]) => {
  const [active, setActive] = useState(ids[0]);
  const jumpUntil = useRef(0);
  const key = ids.join();

  useEffect(() => {
    const list = key.split(",");
    let frame = 0;

    const update = () => {
      frame = 0;
      if (Date.now() < jumpUntil.current) return;
      const first = document.getElementById(list[0]);
      if (!first) return;
      // The same line the sections stop at when jumped to, plus a little
      const line = parseFloat(getComputedStyle(first).scrollMarginTop) + 8;
      let current = list[0];
      for (const id of list) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = id;
      }
      const end = document.documentElement.scrollHeight - window.innerHeight;
      if (end > 0 && window.scrollY >= end - 2) current = list[list.length - 1];
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const settled = () => {
      jumpUntil.current = 0;
      schedule();
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("scrollend", settled);
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("scrollend", settled);
      window.removeEventListener("resize", schedule);
    };
  }, [key]);

  // A tap in the menu: that section is active at once, without lighting up every one passed on the way
  const jumpTo = useCallback((id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    jumpUntil.current = Date.now() + (reduced ? 0 : JUMP_MS);
    setActive(id);
    section.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    // Keyboard and screen reader users land in the section, not back at the menu
    section.focus({ preventScroll: true });
    history.replaceState(null, "", `#${id}`);
  }, []);

  return { active, jumpTo };
};
