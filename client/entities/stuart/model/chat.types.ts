// What the server says while Stuart writes a reply, one server-sent event each
export type StuartReplyEvent =
  | { type: "delta"; text: string }
  // The text shown so far must go: a guard stopped it, the model declined, or it ran too long
  | { type: "replace"; code: "guarded" | "declined" | "too_long" }
  | { type: "error"; code: "resting" | "timeout" }
  | { type: "word_card"; proposalId: string; word: string; translation: string }
  | { type: "warning" }
  | { type: "closed"; cooldownUntil: string; blockedUntil: string | null }
  | { type: "done"; turnsLeft: number };

export interface IStuartState {
  available: boolean;
  blockedUntil: string | null;
  cooldownUntil: string | null;
  maxInputChars: number;
  // The user lets Stuart invite them to study now and then
  initiatives: boolean;
}

// Stuart's invitation of the day: the words come from our own templates, only the counts from the server
export interface IStuartInitiative {
  opener: "due" | "hello";
  due: number;
  material: string | null;
}

export interface IStuartConversation {
  id: string;
  maxTurns: number;
  maxInputChars: number;
  expiresAfterMinutes: number;
}

// Why the server refused to start or continue, before any reply
export type StuartRefusal =
  "expired" | "busy" | "turns" | "cooldown" | "blocked" | "disabled";
