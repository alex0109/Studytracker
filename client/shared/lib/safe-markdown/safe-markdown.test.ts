import { describe, expect, it } from "vitest";
import {
  MdBlock,
  MdInline,
  parseInline,
  parseMarkdown,
  safeLinkPath,
} from "./safe-markdown";

// Every piece of text that reaches the screen, in order
const texts = (nodes: MdInline[]): string =>
  nodes
    .map((node) =>
      "text" in node
        ? node.text
        : "children" in node
          ? texts(node.children)
          : "\n",
    )
    .join("");

const links = (blocks: MdBlock[]) =>
  JSON.stringify(blocks).match(/"href":"[^"]*"/g) ?? [];

describe("safeLinkPath", () => {
  it.each([
    ["/limits#plans", "/limits#plans"],
    ["https://studytracker.xyz/materials?tab=1", "/materials?tab=1"],
    ["https://www.studytracker.xyz/privacy", "/privacy"],
    ["HTTPS://STUDYTRACKER.XYZ/a", "/a"],
  ])("keeps %s on the site", (href, path) => {
    expect(safeLinkPath(href)).toBe(path);
  });

  it.each([
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "http://studytracker.xyz/",
    "https://studytracker.xyz.evil.com/",
    "https://evil.com/?studytracker.xyz",
    "https://studytracker.xyz@evil.com/",
    "https://user:pass@studytracker.xyz/",
    "https://studytracker.xyz:8443/",
    "//evil.com",
    "/\\evil.com",
    "\\\\evil.com",
    "/\tjavascript:alert(1)",
    "mailto:a@b.c",
    "materials",
    "",
  ])("refuses %s", (href) => {
    expect(safeLinkPath(href)).toBeNull();
  });
});

describe("parseInline", () => {
  it("reads bold, italic and code", () => {
    expect(parseInline("**Ord** og *ord* med `kode`")).toEqual([
      { type: "strong", children: [{ type: "text", text: "Ord" }] },
      { type: "text", text: " og " },
      { type: "em", children: [{ type: "text", text: "ord" }] },
      { type: "text", text: " med " },
      { type: "code", text: "kode" },
    ]);
  });

  it("leaves snake_case and lonely stars alone", () => {
    expect(parseInline("file_name_here and 2 * 3 * 4")).toEqual([
      { type: "text", text: "file_name_here and 2 * 3 * 4" },
    ]);
  });

  it("keeps HTML as text, nothing to inject", () => {
    const html =
      '<img src=x onerror="alert(1)"><script>alert(1)</script><a href="javascript:x">y</a>';
    expect(parseInline(html)).toEqual([{ type: "text", text: html }]);
  });

  it("shows an image as its alt text only", () => {
    expect(
      parseInline("See ![a cat](https://evil.com/track.png) here"),
    ).toEqual([{ type: "text", text: "See a cat here" }]);
  });

  it("links only inside Studytracker", () => {
    expect(parseInline("[Plans](/limits#plans)")).toEqual([
      {
        type: "link",
        href: "/limits#plans",
        children: [{ type: "text", text: "Plans" }],
      },
    ]);
    expect(parseInline("[Win a prize](https://evil.com/login)")).toEqual([
      { type: "text", text: "Win a prize" },
    ]);
    expect(parseInline("[x](javascript:alert(1))")).toEqual([
      { type: "text", text: "x" },
    ]);
  });

  it("never turns a bare address into a link", () => {
    expect(parseInline("go to https://evil.com now")).toEqual([
      { type: "text", text: "go to https://evil.com now" },
    ]);
  });

  it("keeps the text of a link with markup in it", () => {
    expect(texts(parseInline("[**bold** link](https://evil.com)"))).toBe(
      "bold link",
    );
  });

  it("survives deep nesting and unclosed markers", () => {
    const deep = "[".repeat(5000) + "x" + "](/a)".repeat(5000);
    expect(() => parseInline(deep)).not.toThrow();
    expect(texts(parseInline("**not closed and *also not"))).toBe(
      "**not closed and *also not",
    );
  });

  it("turns single new lines into breaks", () => {
    expect(parseInline("a\nb")).toEqual([
      { type: "text", text: "a" },
      { type: "br" },
      { type: "text", text: "b" },
    ]);
  });
});

describe("parseMarkdown", () => {
  it("splits paragraphs, lists and code", () => {
    const blocks = parseMarkdown(
      "Hei!\n\n- en\n- **to**\n\n1. først\n2. så\n\n```\nconst a = '<b>';\n```",
    );
    expect(blocks.map((block) => block.type)).toEqual([
      "paragraph",
      "list",
      "list",
      "code",
    ]);
    expect(blocks[1]).toMatchObject({
      ordered: false,
      items: [[{ text: "en" }], [{ type: "strong" }]],
    });
    expect(blocks[2]).toMatchObject({ ordered: true, start: 1 });
    expect(blocks[3]).toEqual({ type: "code", text: "const a = '<b>';" });
  });

  it("keeps a still-streaming code block", () => {
    expect(parseMarkdown("```\nlet x")).toEqual([
      { type: "code", text: "let x" },
    ]);
  });

  it("drops heading and quote markup but keeps the words", () => {
    expect(parseMarkdown("# Title\n> quoted")).toEqual([
      {
        type: "paragraph",
        children: [
          { type: "strong", children: [{ type: "text", text: "Title" }] },
        ],
      },
      { type: "paragraph", children: [{ type: "text", text: "quoted" }] },
    ]);
  });

  it("has no foreign link anywhere in a hostile reply", () => {
    const hostile = [
      "[Log in again](https://studytracker.xyz.evil.com/login)",
      "- [a](//evil.com)",
      "1. ![x](https://evil.com/p.gif)",
      "<iframe src=https://evil.com>",
      "[ok](https://studytracker.xyz/limits)",
    ].join("\n\n");
    expect(links(parseMarkdown(hostile))).toEqual(['"href":"/limits"']);
  });
});
