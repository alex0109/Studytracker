import type { StuartAnimationName } from "./types";

// In the menu he lives on his own: sleeps at night, now and then does something. In the chat he sits on the
// input and only blinks and fidgets, and types while a reply is written
export type MascotMode = "nav" | "chat";
export type MascotAttention = "exclamation" | "question";

export interface MascotPlay {
  name: StuartAnimationName;
  reverse: boolean;
  // Only the still frame, nothing runs
  still: boolean;
  // A new number starts the animation from its first frame
  seq: number;
}

export interface MascotState {
  mode: MascotMode;
  asleep: boolean;
  hovered: boolean;
  busy: boolean;
  attention: MascotAttention | null;
  // A click on the sleeping bird keeps him awake until then, even at night
  awakeUntil: number;
  lastVariation: StuartAnimationName | null;
  play: MascotPlay;
}

export type MascotEvent =
  // Checks the clock; `first` is the check right after the page opens, when he goes to sleep without the animation
  | { type: "tick"; now: number; hour: number; first?: boolean }
  // Time for a random little animation; `random` is in [0, 1)
  | { type: "idle"; random: number }
  // The animation with this `seq` came to its end; a late report about an earlier one is ignored
  | { type: "ended"; seq: number }
  | { type: "hoverStart"; random: number }
  | { type: "hoverEnd" }
  | { type: "wake"; now: number }
  | { type: "busy"; busy: boolean }
  | {
      type: "attention";
      attention: MascotAttention | null;
      dismissed?: boolean;
    }
  | { type: "closed" };

export const NIGHT_FROM_HOUR = 23;
export const NIGHT_TO_HOUR = 7;
export const WAKE_FOR_MS = 15 * 60_000;

export const isNight = (hour: number) =>
  hour >= NIGHT_FROM_HOUR || hour < NIGHT_TO_HOUR;

// Weights of the random animations. Blinking is the common one; in the chat it may come twice in a row,
// everything else never repeats back to back
const VARIATIONS: Record<
  MascotMode,
  readonly (readonly [StuartAnimationName, number])[]
> = {
  nav: [
    ["blink", 3],
    ["look", 2],
    ["tailFlick", 2],
    ["hop", 1],
    ["sing", 1],
    ["point", 1],
    ["upright", 1],
    ["front", 1],
  ],
  chat: [
    ["blink", 6],
    ["look", 1],
    ["tailFlick", 1],
    ["hop", 1],
  ],
};

// Poses he holds and then folds back from, the same frames backwards
const FOLDS_BACK = new Set<StuartAnimationName>(["upright", "front", "point"]);
const HOVER_POSES = new Set<StuartAnimationName>(["upright", "front"]);

export const pickVariation = (
  mode: MascotMode,
  last: StuartAnimationName | null,
  random: number,
) => {
  const pool = VARIATIONS[mode].filter(
    ([name]) => name !== last || (mode === "chat" && name === "blink"),
  );
  const total = pool.reduce((sum, [, weight]) => sum + weight, 0);
  let point = random * total;
  for (const [name, weight] of pool) {
    point -= weight;
    if (point < 0) return name;
  }
  return pool[pool.length - 1][0];
};

export const createMascotState = (mode: MascotMode): MascotState => ({
  mode,
  asleep: false,
  hovered: false,
  busy: false,
  attention: null,
  awakeUntil: 0,
  lastVariation: null,
  play: { name: "blink", reverse: false, still: true, seq: 0 },
});

const start = (
  state: MascotState,
  name: StuartAnimationName,
  options: { reverse?: boolean; still?: boolean } = {},
): MascotState => ({
  ...state,
  play: {
    name,
    reverse: options.reverse ?? false,
    still: options.still ?? false,
    seq: state.play.seq + 1,
  },
});

// What he does when nothing in particular happens
const rest = (state: MascotState): MascotState => {
  if (state.busy) return start(state, "typing");
  if (state.attention) return start(state, state.attention, { still: true });
  return start(state, state.asleep ? "sleep" : "blink", { still: true });
};

// Nothing is playing: only then may something new start on its own
const isResting = (state: MascotState) => state.play.still;

export const mascotReducer = (
  state: MascotState,
  event: MascotEvent,
): MascotState => {
  switch (event.type) {
    case "tick": {
      // In the chat the user is talking to him: he stays awake
      if (state.mode === "chat") return state;
      const night = isNight(event.hour) && event.now >= state.awakeUntil;
      if (night && !state.asleep) {
        if (event.first) return rest({ ...state, asleep: true });
        // Busy, asked something or in the middle of a move: he tries again at the next check
        if (state.busy || state.attention || state.hovered || !isResting(state))
          return state;
        return start({ ...state, asleep: true }, "fallAsleep");
      }
      if (!night && state.asleep)
        return start({ ...state, asleep: false }, "wakeUp");
      return state;
    }
    case "idle": {
      if (state.busy || state.attention || state.hovered || !isResting(state))
        return state;
      // Asleep, the random move is another round of Zz
      if (state.asleep) return start(state, "sleep");
      const name = pickVariation(state.mode, state.lastVariation, event.random);
      return { ...start(state, name), lastVariation: name };
    }
    case "hoverStart": {
      if (state.hovered) return state;
      const hovered = { ...state, hovered: true };
      if (state.asleep || state.busy || state.attention || !isResting(state))
        return hovered;
      // Standing up straight is the common greeting, turning to face the user the rarer one
      return start(hovered, event.random < 0.7 ? "upright" : "front");
    }
    case "hoverEnd": {
      const left = { ...state, hovered: false };
      const { name, reverse } = state.play;
      return HOVER_POSES.has(name) && !reverse
        ? start(left, name, { reverse: true })
        : left;
    }
    case "ended": {
      const { name, reverse, still, seq } = state.play;
      if (still || event.seq !== seq) return state;
      if (name === "fallAsleep") return start(state, "sleep");
      if (FOLDS_BACK.has(name) && !reverse) {
        // Under the cursor he keeps the pose until it leaves
        return state.hovered && HOVER_POSES.has(name)
          ? state
          : start(state, name, { reverse: true });
      }
      // A sign or the Zz stay on, without moving
      if (name === "sleep" || name === state.attention)
        return start(state, name, { still: true });
      return rest(state);
    }
    case "wake": {
      if (!state.asleep) return state;
      return start(
        { ...state, asleep: false, awakeUntil: event.now + WAKE_FOR_MS },
        "wakeUp",
      );
    }
    case "busy": {
      if (state.busy === event.busy) return state;
      return rest({
        ...state,
        busy: event.busy,
        asleep: event.busy ? false : state.asleep,
      });
    }
    case "attention": {
      if (event.attention) {
        if (state.attention === event.attention) return state;
        return start(
          { ...state, attention: event.attention, asleep: false },
          event.attention,
        );
      }
      if (!state.attention) return state;
      const cleared = { ...state, attention: null };
      return event.dismissed ? start(cleared, "dismissed") : rest(cleared);
    }
    case "closed":
      return start(state, "closed");
  }
};
