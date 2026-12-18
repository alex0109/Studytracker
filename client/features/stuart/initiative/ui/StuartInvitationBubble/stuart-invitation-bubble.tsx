"use client";

import {
  FC,
  RefObject,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";
import type { IStuartInitiative } from "@/entities/stuart";
import { useTranslation } from "@/shared/i18n";
import { invitationText } from "../../lib/invitation-text";

interface StuartInvitationBubbleProps {
  initiative: IStuartInitiative;
  // Stuart's button: the bubble hangs under it
  anchor: RefObject<HTMLElement | null>;
  onAccept: () => void;
  onDismiss: () => void;
}

const WIDTH = 288;
const EDGE = 12;
const GAP = 8;

// Moves with the window and with Stuart's own box; the observer also reports once on start, so the
// bubble is placed even when nothing else re-renders after mount
const watch = (anchor: HTMLElement | null) => (onChange: () => void) => {
  const observer = new ResizeObserver(onChange);
  if (anchor) observer.observe(anchor);
  window.addEventListener("resize", onChange);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", onChange);
  };
};

// Where the bubble goes, as a string so the snapshot stays equal while nothing moved. It stays inside the
// screen on a phone, and its tail points at Stuart wherever the bubble had to shift
const placeOf = (anchor: HTMLElement | null) => {
  if (!anchor) return null;
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(WIDTH, window.innerWidth - 2 * EDGE);
  const right = Math.min(
    Math.max(EDGE, window.innerWidth - rect.right),
    window.innerWidth - EDGE - width,
  );
  const tail = window.innerWidth - right - (rect.left + rect.width / 2) - 6;
  return [
    Math.round(rect.bottom + GAP),
    Math.round(right),
    Math.round(width),
    Math.round(tail),
  ].join(",");
};

// A small speech bubble under Stuart in the bar: what he asks, "let's go" and "not now". Esc is "not now".
// It sits above the page in its own layer, so the buttons next to the bar never cover it
export const StuartInvitationBubble: FC<StuartInvitationBubbleProps> = ({
  initiative,
  anchor,
  onAccept,
  onDismiss,
}) => {
  const { t } = useTranslation();
  const box = useRef<HTMLDivElement>(null);
  const element = anchor.current;
  const subscribe = useMemo(() => watch(element), [element]);
  const place = useSyncExternalStore(
    subscribe,
    () => placeOf(anchor.current),
    () => null,
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const focus = document.activeElement;
      if (
        event.key === "Escape" &&
        (box.current?.contains(focus) || anchor.current?.contains(focus))
      )
        onDismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [anchor, onDismiss]);

  if (!place) return null;
  const [top, right, width, tail] = place.split(",").map(Number);

  return createPortal(
    <div
      ref={box}
      id="stuart-invitation"
      role="status"
      aria-label={t("stuart.initiative.label")}
      style={{ top, right, width }}
      className="fixed z-[60] rounded-2xl border border-neutral-200 bg-white p-3 text-left text-sm text-neutral-800 shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
    >
      {/* The tail points up at Stuart */}
      <span
        aria-hidden
        style={{ right: Math.max(10, tail) }}
        className="absolute -top-1.5 size-3 rotate-45 border-t border-l border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900"
      />
      <div className="flex items-start gap-2">
        <p className="flex-1 leading-snug">{invitationText(t, initiative)}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t("stuart.initiative.notNow")}
          className="-m-1 rounded-full p-1 text-neutral-500 outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-neutral-400 dark:hover:bg-neutral-800"
        >
          <LuX aria-hidden className="size-4" />
        </button>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-full px-3 py-1.5 text-neutral-600 outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-neutral-400 max-sm:min-h-11 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          {t("stuart.initiative.notNow")}
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="rounded-full bg-neutral-900 px-3 py-1.5 font-medium text-white outline-none hover:bg-neutral-700 focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 max-sm:min-h-11 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          {t("stuart.initiative.go")}
        </button>
      </div>
    </div>,
    document.body,
  );
};
