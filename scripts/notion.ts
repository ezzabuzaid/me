// Compares a post with the page its look follows, Notion's "A new shape for
// work": the same parts, at four widths. It lists each difference and exits 1
// while there are any. It needs agent-browser on the PATH.
//
//   npm run notion -- <address of a post that has parts>
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const NOTION = "https://www.notion.com/a-new-shape-for-work";
const OURS = process.argv[2];
if (!OURS) throw new Error("Give the address of a post that has parts.");
const WIDTHS = [1440, 1000, 768, 390];

// Each part: how to find it on Notion's page, and on ours. Both are
// expressions that run in the page; `$` and `$$` are querySelector(All) and
// `has` finds the first visible element whose text matches.
const PARTS: Record<string, [notion: string, ours: string]> = {
  subtitle: ["has('p', /^A field guide/)", "$('.post-description')"],
  button: ["has('a', /^Request print copy/)", "$('.post-action')"],
  "contents, part title": [
    "has('nav li > p', /^Introduction/)",
    "$('[data-contents] .part')",
  ],
  "contents, chapter": [
    "has('nav li li span', /^What is the New Shape/)",
    "$('[data-contents] .chapter .title')",
  ],
  "contents, a row": [
    "has('nav li li span', /^Just chatting/)",
    "$$('[data-contents] .chapter .title')[0]",
  ],
  "contents, the next row": [
    "has('nav li li span', /^Out of context/)",
    "$$('[data-contents] .chapter .title')[1]",
  ],
  "contents, number": [
    "has('nav li li a', /^What is the New Shape/).lastElementChild",
    "$('[data-contents] .number')",
  ],
  "part line": [
    "has('p:not(nav *)', /^Introduction$/)",
    "$('.prose .part-label > span')",
  ],
  "dotted line": [
    "has('p:not(nav *)', /^Introduction$/).parentElement",
    "$('.prose .part-label')",
  ],
  "chapter title": [
    "has('section h2', /^What is the New Shape/)",
    "$('.prose h3')",
  ],
  "first text": [
    "has('section p', /^You’re about to learn/)",
    "$('.prose h3 + p')",
  ],
  text: ["has('section p', /^Humans thrive/)", "$$('.prose > p')[1]"],
  "next paragraph": [
    "has('section p', /^AI gives individuals/)",
    "$$('.prose > p')[2]",
  ],
  italic: ["has('section p i', /^teams/)", "$('.prose > p em')"],
  bold: ["has('section p strong', /^Security/)", "$('.prose strong')"],
  "note mark": ["$$('sup a').find(seen)", "$$('.note-mark a').find(seen)"],
  note: [
    "[...$$('aside p'), ...$$('[id^=footnote-] p')].find(seen)",
    "$$('.footnote p, .chapter-notes p').find(seen)",
  ],
  "cited paragraph": [
    "has('section p', /^First, create a shared/)",
    "$('.prose > p:has(.note-mark)')",
  ],
  "list item": ["has('section li p', /^Security/)", "$('.prose > ul > li')"],
  "bottom bar": ["has('button', /^1\\.1/)", "$('[data-reading-label]')"],
  "table head": ["$('th p')", "$('.prose th')"],
  "table cell": [
    "$('td p')",
    "$$('.prose td').find((e) => e.innerText.trim())",
  ],
};

// The distance from the last line of one part to the first line of another,
// between baselines, since letters fill their line differently in each font.
const GAPS: [from: string, to: string][] = [
  ["contents, part title", "contents, chapter"],
  ["contents, a row", "contents, the next row"],
  ["button", "contents, part title"],
  ["part line", "chapter title"],
  ["chapter title", "first text"],
  ["text", "next paragraph"],
];

// What Ezz has accepted, each with its reason. Anything else is a fault.
const ACCEPTED: Record<string, string> = {
  "text: size": "Besley at 17.75px sets the lines that Termoli sets at 18px",
  "subtitle: size": "as the text",
  "next paragraph: size": "as the text",
  "italic: size": "as the text",
  "bold: size": "as the text",
  "first text: size": "as the text",
  "cited paragraph: size": "as the text",
  "list item: size": "as the text",
  "distance from part line to chapter title":
    "Ezz wants no number above a title, and its line was 32px",
};

interface Look {
  font: string;
  size: string;
  weight: string;
  "line height": string;
  colour: string;
  align: string;
  style: string;
  left: string;
  width: string;
  /** The baselines of the first and the last line. */
  first: number;
  last: number;
}

/** The parts of one page at one width, by their names in PARTS. */
type Looks = Record<string, Look | null>;

const MEASURE = `(async () => {
  const $ = (s) => [...document.querySelectorAll(s)].find(seen) ?? null;
  const $$ = (s) => [...document.querySelectorAll(s)];
  function seen(e) { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; }
  const has = (s, text) => $$(s).find((e) => seen(e) && text.test(e.innerText.trim()));
  document.documentElement.dataset.theme = "light";
  await document.fonts.ready;
  // A colour with transparency is what it looks like on white.
  const seenOnWhite = (colour) => {
    const [r, g, b, a = 1] = colour.match(/[\\d.]+/g).map(Number);
    return "#" + [r, g, b].map((v) => Math.round(v * a + 255 * (1 - a)).toString(16).padStart(2, "0")).join("");
  };
  const serif = /Termoli|Besley|Georgia/;
  const look = (e) => {
    if (!e) return null;
    const style = getComputedStyle(e);
    const baseline = (where) => {
      const mark = document.createElement("span");
      mark.style.cssText = "display:inline-block;width:0;height:0";
      e[where](mark);
      const { bottom } = mark.getBoundingClientRect();
      mark.remove();
      return bottom + scrollY;
    };
    const column = e.closest("p, h2, h3, a, td, th") ?? e;
    return {
      font: serif.test(style.fontFamily.split(",")[0]) ? "serif" : "sans-serif",
      size: parseFloat(style.fontSize) + "px",
      weight: style.fontWeight >= 600 ? "bold" : style.fontWeight >= 480 ? "medium" : "regular",
      "line height": +parseFloat(style.lineHeight).toFixed(2) + "px",
      colour: seenOnWhite(style.color),
      align: style.textAlign.replace(/^(start|left)$/, "left"),
      style: style.fontStyle,
      left: Math.round(column.getBoundingClientRect().left) + "px",
      width: Math.round(column.getBoundingClientRect().width) + "px",
      first: baseline("prepend"),
      last: baseline("append"),
    };
  };
  return Object.fromEntries(PARTS.map(([name, find]) => { try { return [name, look(eval(find))]; } catch { return [name, null]; } }));
})()`;

// Where the width is the layout's, not the words'.
const COLUMNS = new Set(["dotted line", "text", "note", "contents, number"]);

// Where the left edge depends on the words, not on the layout.
const CENTRED = new Set([
  "bottom bar",
  "list item",
  "button",
  "contents, part title",
  "part line",
  "italic",
  "bold",
  "note mark",
  "table cell",
  "table head",
  "subtitle",
]);

const profile = mkdtempSync(path.join(tmpdir(), "notion-"));
const browser = (...args: string[]) =>
  execFileSync(
    "agent-browser",
    ["--session", `notion-${process.pid}`, "--profile", profile, ...args],
    {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

const faults: string[] = [];
const accepted = new Set<string>();
let compared = 0;
try {
  const measured = [NOTION, OURS].map((address, side) => {
    browser("open", address);
    browser("wait", "1500");
    return WIDTHS.map((width) => {
      browser("set", "viewport", `${width}`, "900");
      browser("eval", "scrollTo(0, 3000)");
      browser("wait", "600");
      const finders = Object.entries(PARTS).map(([name, find]) => [
        name,
        find[side],
      ]);
      const out = browser(
        "eval",
        MEASURE.replace("PARTS", () => JSON.stringify(finders)),
      );
      const looks: unknown = JSON.parse(out);
      return (typeof looks === "string" ? JSON.parse(looks) : looks) as Looks;
    });
  });
  WIDTHS.forEach((width, index) => {
    const [notion, ours] = measured.map((widths) => widths[index]!) as [
      Looks,
      Looks,
    ];
    const check = (what: string, theirs: string, mine: string) => {
      compared += 1;
      if (theirs === mine) return;
      if (ACCEPTED[what]) accepted.add(`${what}: ${ACCEPTED[what]}`);
      else faults.push(`${width}px  ${what}: Notion ${theirs}, ours ${mine}`);
    };
    for (const name of Object.keys(PARTS)) {
      const [theirs, mine] = [notion[name], ours[name]];
      if (!theirs || !mine) {
        faults.push(
          `${width}px  ${name}: not found on ${theirs ? "our page" : "Notion's page"}`,
        );
        continue;
      }
      for (const key of [
        "font",
        "size",
        "weight",
        "line height",
        "colour",
        "align",
        "style",
        "left",
        "width",
      ] as const) {
        if (key === "left" && CENTRED.has(name)) continue;
        if (key === "width" && !COLUMNS.has(name)) continue;
        // The line has no text of its own.
        if (name === "dotted line" && key !== "left" && key !== "width")
          continue;
        check(`${name}: ${key}`, theirs[key], mine[key]);
      }
    }
    for (const [from, to] of GAPS) {
      const gap = (looks: Looks) =>
        looks[from] && looks[to]
          ? Math.round(looks[to].first - looks[from].last)
          : Number.NaN;
      const [theirs, mine] = [gap(notion), gap(ours)];
      // Each font puts its baseline a little higher or lower in the line.
      if (Math.abs(theirs - mine) <= 2) compared += 1;
      else check(`distance from ${from} to ${to}`, `${theirs}px`, `${mine}px`);
    }
    if (width === 1440) {
      const beside = (looks: Looks) =>
        Math.round(
          (looks.note?.first ?? 0) - (looks["cited paragraph"]?.first ?? 0),
        );
      if (Math.abs(beside(notion) - beside(ours)) <= 2) compared += 1;
      else
        check(
          "note beside its paragraph",
          `${beside(notion)}px`,
          `${beside(ours)}px`,
        );
    }
  });
} finally {
  browser("close");
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}

console.log(
  `${compared} comparisons, ${faults.length} differences, ${accepted.size} accepted`,
);
for (const fault of faults) console.log(`  ${fault}`);
for (const line of accepted) console.log(`  accepted  ${line}`);
process.exitCode = faults.length ? 1 : 0;
