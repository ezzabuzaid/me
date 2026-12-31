import type { MarkdownHeading } from "astro";

export interface OutlineEntry {
  /** The number as printed: "II", "2.1" or "3". */
  number: string;
  slug: string;
  title: string;
}

export interface OutlinePart extends OutlineEntry {
  sections: OutlineEntry[];
}

/** A post with h2 and h3 headings has parts; any other post is one flat list. */
export type Outline =
  | { kind: "parts"; parts: OutlinePart[] }
  | { kind: "flat"; entries: OutlineEntry[] };

const ROMAN_DIGITS = [
  ["L", 50],
  ["XL", 40],
  ["X", 10],
  ["IX", 9],
  ["V", 5],
  ["IV", 4],
  ["I", 1],
] as const;

function toRoman(value: number): string {
  let rest = value;
  let roman = "";
  for (const [digit, size] of ROMAN_DIGITS) {
    while (rest >= size) {
      roman += digit;
      rest -= size;
    }
  }
  return roman;
}

/** The headings the contents list shows. */
export function listedHeadings(headings: MarkdownHeading[]): MarkdownHeading[] {
  return headings.filter(({ depth }) => depth === 2 || depth === 3);
}

/**
 * Numbers the h2 and h3 headings. The counters in markdown.css print the same
 * numbers above the headings: an h3 before the first h2 is a part of its own.
 */
export function buildOutline(all: MarkdownHeading[]): Outline {
  const listed = listedHeadings(all);

  if (new Set(listed.map(({ depth }) => depth)).size < 2) {
    return {
      kind: "flat",
      entries: listed.map(({ slug, text }, index) => ({
        number: String(index + 1),
        slug,
        title: text,
      })),
    };
  }

  const parts: OutlinePart[] = [];
  let openPart: OutlinePart | undefined;
  for (const { depth, slug, text } of listed) {
    if (depth === 3 && openPart) {
      openPart.sections.push({
        number: `${parts.length}.${openPart.sections.length + 1}`,
        slug,
        title: text,
      });
      continue;
    }
    const part: OutlinePart = {
      number: toRoman(parts.length + 1),
      slug,
      title: text,
      sections: [],
    };
    parts.push(part);
    if (depth === 2) openPart = part;
  }
  return { kind: "parts", parts };
}
