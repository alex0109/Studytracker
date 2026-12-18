// One frame of Stuart's pixel art: a path per colour, plus the ring of pixels around him that is drawn
// on light backgrounds, where the white bird would vanish
export interface StuartFrame {
  layers: readonly (readonly [fill: string, path: string])[];
  outline: string;
}

export type StuartAnimationName =
  | "blink"
  | "look"
  | "tailFlick"
  | "hop"
  | "upright"
  | "front"
  | "fallAsleep"
  | "sleep"
  | "wakeUp"
  | "exclamation"
  | "question"
  | "dismissed"
  | "sing"
  | "point"
  | "typing"
  | "closed";

export interface StuartAnimation {
  frames: readonly StuartFrame[];
  // How long each frame stays, in milliseconds
  ms: readonly number[];
  // After the last frame play goes on from this one; null: plays once and keeps the last frame
  loopFrom: number | null;
  // The frame shown when nothing moves: with reduced motion, and when a loop has run long enough
  still: number;
}
