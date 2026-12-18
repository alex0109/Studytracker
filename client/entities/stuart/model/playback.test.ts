import { describe, expect, it } from "vitest";
import { STUART_ANIMATIONS } from "./frames";
import { loopLimitOf, nextStep, passOrder } from "./playback";
import type { StuartAnimation } from "./types";

const fake = (count: number, loopFrom: number | null): StuartAnimation => ({
  frames: Array.from({ length: count }, () => ({ layers: [], outline: "" })),
  ms: Array.from({ length: count }, () => 100),
  loopFrom,
  still: 0,
});

describe("pass order", () => {
  it("plays forward from the first frame", () => {
    expect(passOrder(fake(4, null), false)).toEqual([0, 1, 2, 3]);
  });

  it("folds back from the frame before the last one down to the first", () => {
    expect(passOrder(fake(4, null), true)).toEqual([2, 1, 0]);
  });
});

describe("next step", () => {
  it("keeps the last frame of a single animation", () => {
    expect(nextStep(fake(3, null), false, 2, 300, 0)).toEqual({
      kind: "end",
      show: "hold",
    });
  });

  it("goes back to the loop frame while the loop may run", () => {
    expect(nextStep(fake(6, 4), false, 5, 1000, 3000)).toEqual({
      kind: "frame",
      position: 4,
    });
  });

  it("stops a loop on its still frame once it has run long enough", () => {
    expect(nextStep(fake(6, 4), false, 5, 3200, 3000)).toEqual({
      kind: "end",
      show: "still",
    });
  });

  it("plays a loop once when it is used as a single move", () => {
    expect(nextStep(fake(4, 0), false, 3, 3000, 0)).toEqual({
      kind: "end",
      show: "hold",
    });
  });

  it("never stops typing", () => {
    expect(loopLimitOf("typing")).toBeNull();
    expect(nextStep(fake(4, 0), false, 3, 60_000, null)).toEqual({
      kind: "frame",
      position: 0,
    });
  });
});

describe("generated frames", () => {
  it("give every frame a duration and a valid loop and still frame", () => {
    for (const [name, animation] of Object.entries(STUART_ANIMATIONS)) {
      expect(animation.ms, name).toHaveLength(animation.frames.length);
      expect(animation.still, name).toBeLessThan(animation.frames.length);
      if (animation.loopFrom !== null)
        expect(animation.loopFrom, name).toBeLessThan(animation.frames.length);
      for (const frame of animation.frames)
        expect(frame.layers.length, name).toBeGreaterThan(0);
    }
  });

  it("keep every loop that runs by itself under a few seconds", () => {
    for (const [name, animation] of Object.entries(STUART_ANIMATIONS)) {
      const limit = loopLimitOf(name as keyof typeof STUART_ANIMATIONS);
      if (animation.loopFrom === null || limit === null) continue;
      const cycle = animation.ms
        .slice(animation.loopFrom)
        .reduce((sum, ms) => sum + ms, 0);
      const total = animation.ms.reduce((sum, ms) => sum + ms, 0);
      expect(Math.max(total, limit) + cycle, name).toBeLessThanOrEqual(6500);
    }
  });
});
