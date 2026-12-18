import { StuartReplyEvent } from "../model/chat.types";

const KNOWN = new Set([
  "delta",
  "replace",
  "error",
  "word_card",
  "warning",
  "closed",
  "done",
]);

// Reads server-sent events from text chunks that may split anywhere, even inside a line.
// Unknown or broken events are skipped: an older page must not break on a newer server
export const createSseReader = () => {
  let buffer = "";

  const parse = (block: string): StuartReplyEvent | null => {
    let type = "message";
    const data: string[] = [];
    for (const line of block.split("\n")) {
      if (!line || line.startsWith(":")) continue;
      const colon = line.indexOf(":");
      const field = colon === -1 ? line : line.slice(0, colon);
      const value = colon === -1 ? "" : line.slice(colon + 1).replace(/^ /, "");
      if (field === "event") type = value;
      else if (field === "data") data.push(value);
    }
    if (!KNOWN.has(type) || data.length === 0) return null;
    try {
      const payload = JSON.parse(data.join("\n"));
      return payload && typeof payload === "object"
        ? ({ ...payload, type } as StuartReplyEvent)
        : null;
    } catch {
      return null;
    }
  };

  const take = (final: boolean) => {
    const events: StuartReplyEvent[] = [];
    const blocks = buffer.split("\n\n");
    buffer = final ? "" : (blocks.pop() ?? "");
    for (const block of blocks) {
      const event = parse(block);
      if (event) events.push(event);
    }
    return events;
  };

  return {
    push: (chunk: string) => {
      buffer += chunk.replace(/\r\n?/g, "\n");
      return take(false);
    },
    // The stream ended: whatever is left is the last event
    flush: () => take(true),
  };
};
