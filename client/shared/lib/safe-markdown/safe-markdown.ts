// The little Markdown an AI reply may use, parsed to plain data: React renders it, so no HTML string is
// ever built. Raw HTML stays text, images become their alt text, and links work only inside Studytracker

export type MdInline =
  | { type: "text"; text: string }
  | { type: "strong"; children: MdInline[] }
  | { type: "em"; children: MdInline[] }
  | { type: "code"; text: string }
  | { type: "link"; href: string; children: MdInline[] }
  | { type: "br" };

export type MdBlock =
  | { type: "paragraph"; children: MdInline[] }
  | { type: "list"; ordered: boolean; start: number; items: MdInline[][] }
  | { type: "code"; text: string };

const SITE_HOSTS = new Set(["studytracker.xyz", "www.studytracker.xyz"]);
const SITE = "https://studytracker.xyz";

// A same-site path for a link, or null. Relative paths stay ours; "//x" and "\x" would leave the site
export const safeLinkPath = (raw: string): string | null => {
  const href = raw.trim();
  if (!href || /[\\\u0000-\u001f\u007f\s]/.test(href) || href.startsWith("//"))
    return null;
  if (!href.startsWith("/") && !/^https:\/\//i.test(href)) return null;

  let url: URL;
  try {
    url = new URL(href, SITE);
  } catch {
    return null;
  }
  if (
    url.protocol !== "https:" ||
    !SITE_HOSTS.has(url.hostname) ||
    url.username ||
    url.password ||
    url.port
  )
    return null;
  return `${url.pathname}${url.search}${url.hash}`;
};

const isWordChar = (char: string | undefined) =>
  !!char && /[\p{L}\p{N}]/u.test(char);

// Merges neighbouring text so the output stays small and easy to compare
const pushText = (out: MdInline[], text: string) => {
  if (!text) return;
  const last = out[out.length - 1];
  if (last?.type === "text") last.text += text;
  else out.push({ type: "text", text });
};

// The closing ")" of a link, allowing one level of brackets inside the address
const closingParen = (text: string, from: number) => {
  let depth = 0;
  for (let i = from; i < text.length; i++) {
    if (text[i] === "\n") return -1;
    if (text[i] === "(") depth++;
    if (text[i] === ")") {
      if (depth === 0) return i;
      depth--;
    }
  }
  return -1;
};

export const parseInline = (text: string, depth = 0): MdInline[] => {
  const out: MdInline[] = [];
  let i = 0;

  while (i < text.length) {
    const char = text[i];
    const rest = text.slice(i);

    if (char === "\n") {
      out.push({ type: "br" });
      i++;
      continue;
    }

    if (
      char === "\\" &&
      i + 1 < text.length &&
      /[\\`*_[\]()!#-]/.test(text[i + 1])
    ) {
      pushText(out, text[i + 1]);
      i += 2;
      continue;
    }

    if (char === "`") {
      const end = text.indexOf("`", i + 1);
      if (end > i + 1) {
        out.push({ type: "code", text: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Nesting is capped: a reply full of brackets can't make the parser dig forever
    if (depth < 4) {
      if (rest.startsWith("**") || rest.startsWith("__")) {
        const marker = rest.slice(0, 2);
        const end = text.indexOf(marker, i + 2);
        if (end > i + 2 && text[i + 2] !== " ") {
          out.push({
            type: "strong",
            children: parseInline(text.slice(i + 2, end), depth + 1),
          });
          i = end + 2;
          continue;
        }
      }

      // "_" only around whole words, so snake_case and file_names stay as they are
      if (
        (char === "*" || char === "_") &&
        text[i + 1] !== " " &&
        text[i + 1] !== char
      ) {
        const end = text.indexOf(char, i + 1);
        const wordSafe =
          char === "*" ||
          (!isWordChar(text[i - 1]) && !isWordChar(text[end + 1]));
        if (
          end > i + 1 &&
          text[end - 1] !== " " &&
          wordSafe &&
          !text.slice(i + 1, end).includes("\n")
        ) {
          out.push({
            type: "em",
            children: parseInline(text.slice(i + 1, end), depth + 1),
          });
          i = end + 1;
          continue;
        }
      }

      // An image never loads: its alt text is shown instead
      const image = /^!\[([^\]\n]*)\]\(/.exec(rest);
      if (image) {
        const end = closingParen(text, i + image[0].length);
        if (end !== -1) {
          pushText(out, image[1]);
          i = end + 1;
          continue;
        }
      }

      const link = /^\[([^\]\n]+)\]\(/.exec(rest);
      if (link) {
        const end = closingParen(text, i + link[0].length);
        if (end !== -1) {
          const children = parseInline(link[1], depth + 1);
          const href = safeLinkPath(text.slice(i + link[0].length, end));
          if (href) out.push({ type: "link", href, children });
          else
            children.forEach((child) =>
              child.type === "text"
                ? pushText(out, child.text)
                : out.push(child),
            );
          i = end + 1;
          continue;
        }
      }
    }

    pushText(out, char);
    i++;
  }

  return out;
};

const BULLET = /^\s{0,3}[-*•]\s+(.*)$/;
const ORDERED = /^\s{0,3}(\d{1,3})[.)]\s+(.*)$/;
const FENCE = /^\s{0,3}```/;
const HEADING = /^\s{0,3}#{1,6}\s+(.*)$/;
const QUOTE = /^\s{0,3}>\s?(.*)$/;

export const parseMarkdown = (source: string): MdBlock[] => {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: MdBlock[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    const text = paragraph.join("\n").trim();
    if (text) blocks.push({ type: "paragraph", children: parseInline(text) });
    paragraph = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (FENCE.test(line)) {
      flushParagraph();
      const code: string[] = [];
      i++;
      // An unclosed fence (a reply still streaming) runs to the end
      while (i < lines.length && !FENCE.test(lines[i])) code.push(lines[i++]);
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      continue;
    }

    const bullet = BULLET.exec(line);
    const ordered = ORDERED.exec(line);
    if (bullet || ordered) {
      flushParagraph();
      const isOrdered = !bullet;
      const items: MdInline[][] = [];
      const start = ordered ? Number(ordered[1]) : 1;
      while (i < lines.length) {
        const match = isOrdered
          ? ORDERED.exec(lines[i])
          : BULLET.exec(lines[i]);
        if (!match) break;
        items.push(parseInline((isOrdered ? match[2] : match[1]).trim()));
        i++;
      }
      i--;
      blocks.push({ type: "list", ordered: isOrdered, start, items });
      continue;
    }

    // Headings and quotes aren't part of a chat reply: their words stay, the markup goes
    const heading = HEADING.exec(line);
    if (heading) {
      flushParagraph();
      blocks.push({
        type: "paragraph",
        children: [
          { type: "strong", children: parseInline(heading[1].trim()) },
        ],
      });
      continue;
    }

    paragraph.push(QUOTE.exec(line)?.[1] ?? line);
  }

  flushParagraph();
  return blocks;
};
