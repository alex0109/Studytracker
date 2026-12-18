import { describe, expect, it } from "vitest";
import {
  createMascotState,
  isNight,
  mascotReducer,
  pickVariation,
  WAKE_FOR_MS,
  type MascotEvent,
  type MascotState,
} from "./mascot-machine";

const NOON = new Date(2026, 11, 12, 12, 0).getTime();
const MIDNIGHT = new Date(2026, 11, 13, 0, 30).getTime();

const run = (state: MascotState, ...events: MascotEvent[]) =>
  events.reduce(mascotReducer, state);
const ended = (state: MascotState): MascotEvent => ({
  type: "ended",
  seq: state.play.seq,
});
// Lets the animation on screen finish, as the sprite would report it
const finish = (state: MascotState) => mascotReducer(state, ended(state));

describe("night", () => {
  it("is from 23:00 to 07:00", () => {
    expect([22, 23, 0, 6, 7].map(isNight)).toEqual([
      false,
      true,
      true,
      true,
      false,
    ]);
  });

  it("puts him to sleep at once when the page opens at night", () => {
    const state = run(createMascotState("nav"), {
      type: "tick",
      now: MIDNIGHT,
      hour: 0,
      first: true,
    });
    expect(state.asleep).toBe(true);
    expect(state.play).toMatchObject({ name: "sleep", still: true });
  });

  it("lets him fall asleep with the animation when night comes later, then the Zz settle", () => {
    let state = run(createMascotState("nav"), {
      type: "tick",
      now: MIDNIGHT,
      hour: 23,
    });
    expect(state.play.name).toBe("fallAsleep");
    state = finish(state);
    expect(state.play).toMatchObject({ name: "sleep", still: false });
    state = finish(state);
    expect(state.play).toMatchObject({ name: "sleep", still: true });
  });

  it("waits until a move is over before he falls asleep", () => {
    let state = run(createMascotState("nav"), { type: "idle", random: 0 });
    expect(state.play.name).toBe("blink");
    state = run(state, { type: "tick", now: MIDNIGHT, hour: 23 });
    expect(state.asleep).toBe(false);
  });

  it("wakes on a click, stays awake for a while and sleeps again after it", () => {
    let state = run(createMascotState("nav"), {
      type: "tick",
      now: MIDNIGHT,
      hour: 0,
      first: true,
    });
    state = run(state, { type: "wake", now: MIDNIGHT });
    expect(state.asleep).toBe(false);
    expect(state.play.name).toBe("wakeUp");
    state = finish(state);
    expect(state.play).toMatchObject({ name: "blink", still: true });

    state = run(state, { type: "tick", now: MIDNIGHT + 60_000, hour: 0 });
    expect(state.asleep).toBe(false);
    state = run(state, { type: "tick", now: MIDNIGHT + WAKE_FOR_MS, hour: 0 });
    expect(state.play.name).toBe("fallAsleep");
  });

  it("wakes up by himself in the morning", () => {
    let state = run(createMascotState("nav"), {
      type: "tick",
      now: MIDNIGHT,
      hour: 0,
      first: true,
    });
    state = run(state, { type: "tick", now: NOON, hour: 7 });
    expect(state.asleep).toBe(false);
    expect(state.play.name).toBe("wakeUp");
  });

  it("never sleeps in the chat", () => {
    const state = run(createMascotState("chat"), {
      type: "tick",
      now: MIDNIGHT,
      hour: 0,
      first: true,
    });
    expect(state.asleep).toBe(false);
  });

  it("gets another round of Zz as his random move while asleep", () => {
    let state = run(createMascotState("nav"), {
      type: "tick",
      now: MIDNIGHT,
      hour: 0,
      first: true,
    });
    state = run(state, { type: "idle", random: 0.5 });
    expect(state.play).toMatchObject({ name: "sleep", still: false });
  });
});

describe("random moves", () => {
  it("never repeats the same move back to back in the menu", () => {
    let state = createMascotState("nav");
    let last = state.lastVariation;
    for (let i = 0; i < 200; i++) {
      state = run(state, { type: "idle", random: (i * 0.37) % 1 });
      expect(state.play.name).not.toBe(last);
      last = state.play.name;
      // Lets it finish, including poses that fold back
      while (!state.play.still) state = finish(state);
    }
  });

  it("may blink twice in a row in the chat, the other moves never repeat", () => {
    expect(pickVariation("chat", "blink", 0)).toBe("blink");
    expect(pickVariation("chat", "hop", 0.999)).not.toBe("hop");
  });

  it("starts nothing while a move is still playing", () => {
    const moving = run(createMascotState("nav"), { type: "idle", random: 0 });
    expect(run(moving, { type: "idle", random: 0.9 })).toBe(moving);
  });

  it("folds a pose back and then rests", () => {
    // "point" comes after blink, look, tail flick, hop and sing in the weights of the menu (12 in all)
    const pointAt = (3 + 2 + 2 + 1 + 1 + 0.5) / 12;
    let state = run(createMascotState("nav"), {
      type: "idle",
      random: pointAt,
    });
    expect(state.play.name).toBe("point");
    state = finish(state);
    expect(state.play).toMatchObject({ name: "point", reverse: true });
    state = finish(state);
    expect(state.play).toMatchObject({ name: "blink", still: true });
  });

  it("ignores a late end of an earlier animation", () => {
    const first = run(createMascotState("nav"), { type: "idle", random: 0 });
    const stale = { type: "ended", seq: first.play.seq - 1 } as const;
    expect(run(first, stale)).toBe(first);
  });
});

describe("hover", () => {
  it("greets with a pose, keeps it while hovered and folds it back on leave", () => {
    let state = run(createMascotState("nav"), {
      type: "hoverStart",
      random: 0.1,
    });
    expect(state.play).toMatchObject({ name: "upright", reverse: false });
    state = finish(state);
    expect(state.play).toMatchObject({ name: "upright", reverse: false });
    state = run(state, { type: "hoverEnd" });
    expect(state.play).toMatchObject({ name: "upright", reverse: true });
    state = finish(state);
    expect(state.play).toMatchObject({ name: "blink", still: true });
  });

  it("turns to the front as the rarer greeting", () => {
    const state = run(createMascotState("nav"), {
      type: "hoverStart",
      random: 0.9,
    });
    expect(state.play.name).toBe("front");
  });

  it("does not greet while asleep", () => {
    let state = run(createMascotState("nav"), {
      type: "tick",
      now: MIDNIGHT,
      hour: 0,
      first: true,
    });
    state = run(state, { type: "hoverStart", random: 0.1 });
    expect(state.play).toMatchObject({ name: "sleep", still: true });
  });
});

describe("chat", () => {
  it("types while busy and rests afterwards", () => {
    let state = run(createMascotState("chat"), { type: "busy", busy: true });
    expect(state.play).toMatchObject({ name: "typing", still: false });
    expect(run(state, { type: "idle", random: 0 })).toBe(state);
    state = run(state, { type: "busy", busy: false });
    expect(state.play).toMatchObject({ name: "blink", still: true });
  });

  it("plays the closing animation and rests", () => {
    let state = run(createMascotState("chat"), { type: "closed" });
    expect(state.play.name).toBe("closed");
    state = finish(state);
    expect(state.play).toMatchObject({ name: "blink", still: true });
  });
});

describe("attention", () => {
  it("raises the sign, keeps it still after a while and nods when dismissed", () => {
    let state = run(createMascotState("nav"), {
      type: "attention",
      attention: "question",
    });
    expect(state.play).toMatchObject({ name: "question", still: false });
    state = finish(state);
    expect(state.play).toMatchObject({ name: "question", still: true });
    expect(run(state, { type: "idle", random: 0 })).toBe(state);
    state = run(state, { type: "attention", attention: null, dismissed: true });
    expect(state.play.name).toBe("dismissed");
    state = finish(state);
    expect(state.play).toMatchObject({ name: "blink", still: true });
  });

  it("lowers the sign without a nod when the question is answered", () => {
    let state = run(createMascotState("nav"), {
      type: "attention",
      attention: "exclamation",
    });
    state = run(state, { type: "attention", attention: null });
    expect(state.play).toMatchObject({ name: "blink", still: true });
  });
});
