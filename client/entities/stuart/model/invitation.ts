import type { IStuartInitiative } from "./chat.types";

// Stuart's invitation of the day, shared by the bar (where he asks) and the chat (where it goes on).
// In memory of this tab only: it is set in the browser, so the server render never sees one
export type StuartInvitationStatus = "open" | "accepted" | "dismissed" | "used";

export interface StuartInvitation {
  initiative: IStuartInitiative;
  status: StuartInvitationStatus;
}

let current: StuartInvitation | null = null;
const listeners = new Set<() => void>();

export const stuartInvitation = {
  get: () => current,
  set: (next: StuartInvitation | null) => {
    current = next;
    listeners.forEach((listener) => listener());
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
