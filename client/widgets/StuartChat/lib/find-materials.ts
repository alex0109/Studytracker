export interface Searchable {
  title: string;
  updatedAt: string | Date;
}

// A part of the title to highlight, in the title's own positions
export interface MatchRange {
  start: number;
  end: number;
}

export interface MaterialMatch<T> {
  item: T;
  ranges: MatchRange[];
}

// Case, accents and the kind of apostrophe don't matter: "норвезька" finds "Норвезька", "pa" finds "på"
const fold = (text: string) =>
  text
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’ʼ`]/g, "'");

// The folded title plus, for every folded character, where it came from, so matches map back to the title
const foldWithMap = (title: string) => {
  let folded = "";
  const origin: number[] = [];
  let index = 0;
  for (const char of title) {
    const part = fold(char);
    for (let i = 0; i < part.length; i++) origin.push(index);
    folded += part;
    index += char.length;
  }
  origin.push(index);
  return { folded, origin };
};

const merge = (ranges: MatchRange[]) =>
  ranges
    .sort((a, b) => a.start - b.start)
    .reduce<MatchRange[]>((all, range) => {
      const last = all.at(-1);
      if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
      else all.push({ ...range });
      return all;
    }, []);

const time = (value: string | Date) => new Date(value).getTime() || 0;

// The materials worked on last come first. With a query: every word must be in the title, titles that
// start with it go first, and the matched words are marked
export const findMaterials = <T extends Searchable>(
  items: readonly T[],
  query: string,
): MaterialMatch<T>[] => {
  const recent = [...items].sort((a, b) => time(b.updatedAt) - time(a.updatedAt));
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return recent.map((item) => ({ item, ranges: [] }));

  const whole = terms.join(" ");
  const matches: (MaterialMatch<T> & { rank: number })[] = [];
  for (const item of recent) {
    const { folded, origin } = foldWithMap(item.title);
    const ranges: MatchRange[] = [];
    let all = true;
    for (const term of terms) {
      const at = folded.indexOf(term);
      if (at === -1) {
        all = false;
        break;
      }
      ranges.push({ start: origin[at], end: origin[at + term.length] });
    }
    if (!all) continue;

    const rank = folded.startsWith(whole)
      ? 0
      : new RegExp(`(^|[^\\p{L}\\p{N}])${terms[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u").test(folded)
        ? 1
        : 2;
    matches.push({ item, ranges: merge(ranges), rank });
  }

  // A stable sort keeps the recent-first order inside each rank
  return matches.sort((a, b) => a.rank - b.rank).map(({ item, ranges }) => ({ item, ranges }));
};
