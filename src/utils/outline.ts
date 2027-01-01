import type { MarkdownHeading } from "astro";

export interface OutlineEntry {
  /** As printed: "I" for a part, "1.1" for what is in it, "1" with no parts. */
  number: string;
  slug: string;
  title: string;
  level: Level;
}

/**
 * A part is a label with chapters under it. A chapter has a large title. A
 * section has a small one, in a post that has chapters but no parts.
 */
export type Level = "part" | "chapter" | "section";

/**
 * What each h2 and h3 of a post is, in reading order. An h2 is a part, as in
 * Notion's "A new shape for work", when at least half of the h2s hold an h3.
 * With fewer, the contents list would be mostly labels with nothing under them.
 */
export function levelsOf(depths: (2 | 3)[]): Level[] {
  const first = depths.indexOf(2);
  const parts = depths.filter((depth) => depth === 2).length;
  const filled = depths.filter(
    (depth, at) => depth === 2 && depths[at + 1] === 3,
  ).length;
  const hasParts = filled > 0 && filled * 2 >= parts;
  return depths.map((depth, at) => {
    if (depth === 2) return hasParts ? "part" : "chapter";
    return hasParts || first < 0 || at < first ? "chapter" : "section";
  });
}

export function buildOutline(headings: MarkdownHeading[]): OutlineEntry[] {
  const titles = headings.filter(({ depth }) => depth === 2 || depth === 3);
  const levels = levelsOf(titles.map(({ depth }) => depth as 2 | 3));
  const hasParts = levels.includes("part");
  let outer = 0;
  let inner = 0;
  return titles.map(({ slug, text }, at) => {
    const level = levels[at]!;
    if (level === "part" || (level === "chapter" && !hasParts)) {
      outer += 1;
      inner = 0;
      const number = level === "part" ? roman(outer) : String(outer);
      return { number, slug, title: text, level };
    }
    inner += 1;
    return { number: `${outer}.${inner}`, slug, title: text, level };
  });
}

export function roman(value: number): string {
  const steps: [number, string][] = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rest = value;
  let numeral = "";
  for (const [step, letters] of steps) {
    for (; rest >= step; rest -= step) numeral += letters;
  }
  return numeral;
}
