import { describe, expect, it } from "vitest";
import { findMaterials } from "./find-materials";

const m = (title: string, updatedAt: string) => ({ title, updatedAt });

const items = [
  m("Biology: cell respiration", "2026-12-01"),
  m("Norsk grammatikk: preposisjoner på og i", "2026-12-10"),
  m("Англійські фразові дієслова", "2026-12-05"),
  m("Їжа та напої: лексика", "2026-11-20"),
];

const titles = (query: string) => findMaterials(items, query).map((x) => x.item.title);

describe("findMaterials", () => {
  it("lists the materials worked on last first when nothing is typed", () => {
    expect(titles("  ")).toEqual([
      "Norsk grammatikk: preposisjoner på og i",
      "Англійські фразові дієслова",
      "Biology: cell respiration",
      "Їжа та напої: лексика",
    ]);
  });

  it("ignores case and accents", () => {
    expect(titles("PA OG")).toEqual(["Norsk grammatikk: preposisjoner på og i"]);
    expect(titles("іжа")).toEqual(["Їжа та напої: лексика"]);
  });

  it("needs every word, in any order", () => {
    expect(titles("дієслова англійські")).toEqual(["Англійські фразові дієслова"]);
    expect(titles("дієслова норвезькі")).toEqual([]);
  });

  it("puts titles that start with the query before ones that only contain it", () => {
    const list = [m("Cell biology", "2026-01-01"), m("Biology of the cell", "2025-01-01")];
    expect(findMaterials(list, "bio").map((x) => x.item.title)).toEqual(["Biology of the cell", "Cell biology"]);
  });

  it("marks the matched words in the title's own positions", () => {
    const [match] = findMaterials([m("Їжа та напої", "2026-01-01")], "напо їж");
    expect(match.ranges).toEqual([
      { start: 0, end: 2 },
      { start: 7, end: 11 },
    ]);
  });
});
