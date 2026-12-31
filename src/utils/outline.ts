import type { MarkdownHeading } from "astro";

export interface OutlineEntry {
  /** The number as printed: "2" for a chapter, "2.1" for a section. */
  number: string;
  slug: string;
  title: string;
  level: "chapter" | "section";
}

/**
 * Numbers the h2 and h3 headings in reading order for the contents list and the
 * reading bar. An h3 with no h2 before it is a chapter, as in markdown.css.
 */
export function buildOutline(headings: MarkdownHeading[]): OutlineEntry[] {
  let chapter = 0;
  let section = 0;
  let inChapter = false;
  return headings
    .filter(({ depth }) => depth === 2 || depth === 3)
    .map(({ depth, slug, text }) => {
      if (depth === 3 && inChapter) {
        section += 1;
        const number = `${chapter}.${section}`;
        return { number, slug, title: text, level: "section" };
      }
      chapter += 1;
      section = 0;
      inChapter = depth === 2;
      return { number: String(chapter), slug, title: text, level: "chapter" };
    });
}
