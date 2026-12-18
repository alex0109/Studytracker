"use client";

import {
  PointerEvent,
  useCallback,
  useEffect,
  useReducer,
  useRef,
} from "react";
import { useReducedMotion } from "framer-motion";
import { useStudyFocus } from "@/shared/hooks";
import {
  createMascotState,
  mascotReducer,
  type MascotAttention,
  type MascotMode,
} from "../model/mascot-machine";

// Seconds between his random moves: rare in the menu, so he never pulls the eye away for long;
// in the chat a blink every few seconds, while the user is around
const IDLE_DELAY: Record<MascotMode, readonly [min: number, max: number]> = {
  nav: [45_000, 120_000],
  chat: [4_000, 9_000],
};
// In the chat he keeps still after a minute without typing
const CHAT_QUIET_AFTER_MS = 60_000;
const CLOCK_EVERY_MS = 60_000;

interface StuartMascotOptions {
  mode: MascotMode;
  // A reply is being written: he types
  busy?: boolean;
  // He wants to say something, with a "!" or a "?" over his head
  attention?: MascotAttention | null;
}

export const useStuartMascot = ({
  mode,
  busy = false,
  attention = null,
}: StuartMascotOptions) => {
  const [state, dispatch] = useReducer(mascotReducer, mode, createMascotState);
  const reduceMotion = useReducedMotion() ?? false;
  const studying = useStudyFocus();
  const lastActivity = useRef(0);

  // Sleeps at night by the user's own clock: checked when the page opens and then every minute
  useEffect(() => {
    if (mode !== "nav") return;
    const check = (first: boolean) => {
      const now = new Date();
      dispatch({
        type: "tick",
        now: now.getTime(),
        hour: now.getHours(),
        first,
      });
    };
    check(true);
    const timer = window.setInterval(() => check(false), CLOCK_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [mode]);

  useEffect(() => {
    dispatch({ type: "busy", busy });
  }, [busy]);

  useEffect(() => {
    dispatch({ type: "attention", attention });
  }, [attention]);

  // Random moves: none with reduced motion, during a study session, or in a tab nobody looks at
  useEffect(() => {
    if (reduceMotion || studying) return;
    lastActivity.current = Date.now();
    const [min, max] = IDLE_DELAY[mode];
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(
        () => {
          const quiet =
            mode === "chat" &&
            Date.now() - lastActivity.current > CHAT_QUIET_AFTER_MS;
          if (!document.hidden && !quiet)
            dispatch({ type: "idle", random: Math.random() });
          schedule();
        },
        min + Math.random() * (max - min),
      );
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [mode, reduceMotion, studying]);

  const onEnd = useCallback(
    (seq: number) => dispatch({ type: "ended", seq }),
    [],
  );

  // Only a mouse: on touch the hover would stay on after the tap
  const onPointerEnter = useCallback(
    (event: PointerEvent) => {
      if (event.pointerType === "mouse" && !reduceMotion)
        dispatch({ type: "hoverStart", random: Math.random() });
    },
    [reduceMotion],
  );
  const onPointerLeave = useCallback(() => dispatch({ type: "hoverEnd" }), []);

  const wake = useCallback(
    () => dispatch({ type: "wake", now: Date.now() }),
    [],
  );
  const dismiss = useCallback(
    () => dispatch({ type: "attention", attention: null, dismissed: true }),
    [],
  );
  const close = useCallback(() => dispatch({ type: "closed" }), []);
  // The user typed or sent something: in the chat he stays lively for another minute
  const nudge = useCallback(() => {
    lastActivity.current = Date.now();
  }, []);

  return {
    play: state.play,
    asleep: state.asleep,
    onEnd,
    hover: { onPointerEnter, onPointerLeave },
    wake,
    dismiss,
    close,
    nudge,
  };
};
