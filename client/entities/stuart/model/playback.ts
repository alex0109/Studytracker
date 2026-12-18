import type { StuartAnimation, StuartAnimationName } from "./types";

// Loops stop after about this long and keep their still frame: nothing on the page moves on its own
// for more than a few seconds (WCAG 2.2.2). Typing is a busy sign and runs while a reply is written
const LOOP_LIMITS: Partial<Record<StuartAnimationName, number | null>> = {
  sleep: 3000,
  exclamation: 3000,
  question: 3000,
  sing: 2500,
  typing: null,
};

// Milliseconds a loop may run before it stops; 0: a single pass; null: until the animation changes
export const loopLimitOf = (name: StuartAnimationName): number | null => {
  const limit = LOOP_LIMITS[name];
  return limit === undefined ? 0 : limit;
};

// Frames of one pass. Backwards starts one before the last frame, which is already on screen,
// and ends on the first: a hover pose folds back the way it came
export const passOrder = (
  animation: Pick<StuartAnimation, "frames">,
  reverse: boolean,
): number[] => {
  const count = animation.frames.length;
  if (!reverse) return Array.from({ length: count }, (_, i) => i);
  return Array.from(
    { length: Math.max(count - 1, 0) },
    (_, i) => count - 2 - i,
  );
};

export type PlaybackStep =
  | { kind: "frame"; position: number }
  // Played to the end: "hold" keeps the last frame, "still" switches to the still frame
  | { kind: "end"; show: "hold" | "still" };

// What follows a frame of the pass once its time is up. `elapsed` counts the whole play, `loopLimit` as in loopLimitOf
export const nextStep = (
  animation: Pick<StuartAnimation, "frames" | "loopFrom">,
  reverse: boolean,
  position: number,
  elapsed: number,
  loopLimit: number | null,
): PlaybackStep => {
  const order = passOrder(animation, reverse);
  if (position + 1 < order.length)
    return { kind: "frame", position: position + 1 };
  if (reverse || animation.loopFrom === null)
    return { kind: "end", show: "hold" };
  if (loopLimit !== null && elapsed >= loopLimit)
    return { kind: "end", show: loopLimit === 0 ? "hold" : "still" };
  return { kind: "frame", position: animation.loopFrom };
};
