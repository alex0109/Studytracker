import { describe, expect, it } from "vitest";
import { createSseReader } from "./sse";

describe("createSseReader", () => {
  it("reads events split anywhere", () => {
    const reader = createSseReader();
    const stream =
      'event: delta\ndata: {"text":"Hei "}\n\nevent: delta\ndata: {"text":"der"}\n\nevent: done\ndata: {"turnsLeft":49}\n\n';
    const events = [];
    for (let i = 0; i < stream.length; i += 7)
      events.push(...reader.push(stream.slice(i, i + 7)));
    events.push(...reader.flush());

    expect(events).toEqual([
      { type: "delta", text: "Hei " },
      { type: "delta", text: "der" },
      { type: "done", turnsLeft: 49 },
    ]);
  });

  it("handles CRLF and comments", () => {
    const reader = createSseReader();
    expect(
      reader.push(": ping\r\n\r\nevent: warning\r\ndata: {}\r\n\r\n"),
    ).toEqual([{ type: "warning" }]);
  });

  it("skips unknown and broken events", () => {
    const reader = createSseReader();
    expect(
      reader.push(
        'event: surprise\ndata: {"a":1}\n\nevent: delta\ndata: {broken\n\nevent: delta\ndata: "text"\n\n',
      ),
    ).toEqual([]);
  });

  it("keeps the event type from the event line, not from the data", () => {
    const reader = createSseReader();
    expect(
      reader.push('event: delta\ndata: {"type":"closed","text":"x"}\n\n'),
    ).toEqual([{ type: "delta", text: "x" }]);
  });

  it("returns the last event without a trailing blank line on flush", () => {
    const reader = createSseReader();
    expect(reader.push('event: done\ndata: {"turnsLeft":3}')).toEqual([]);
    expect(reader.flush()).toEqual([{ type: "done", turnsLeft: 3 }]);
  });
});
