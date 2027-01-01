// Checks the built site in dist/, as a reader gets it. `npm run build` ends
// with these, so a failure stops the deploy and the live site stays as it is.
import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { load } from "cheerio";
import type { Element } from "domhandler";
import { getDocument, OPS } from "pdfjs-dist/legacy/build/pdf.mjs";

const SITE = "https://ezz.sh";
const DIST = path.resolve(process.env.SITE_DIR ?? "dist");
// styles/print.css: A4 with 33mm at each side, in points.
const RIGHT_EDGE = ((210 - 33) / 25.4) * 72;

const pages = new Map(
  globSync("**/*.html", { cwd: DIST }).map((file) => [
    file,
    load(readFileSync(path.join(DIST, file), "utf8")),
  ]),
);
const posts = [...pages.keys()]
  .filter((file) => /^posts\/[^/]+\/index\.html$/.test(file))
  .map((file) => path.basename(path.dirname(file)));

test("every post that is not a draft is published", () => {
  const written = globSync("src/content/posts/*.{md,mdx}").filter(
    (file) => !/^draft:\s*true/m.test(readFileSync(file, "utf8")),
  );
  assert.ok(written.length > 0);
  assert.equal(posts.length, written.length);
});

// WeasyPrint draws letters of one file with the shapes of another when both
// have the same font name, as the subsets of a font package do.
test("each font name of the PDF is one file", () => {
  const css = readFileSync("src/styles/print.css", "utf8");
  assert.doesNotMatch(css, /@import/);
  const names = [...css.matchAll(/@font-face \{(.*?)\}/gs)].map(
    ([, face = ""]) =>
      ["family", "style"]
        .map((key) => new RegExp(`font-${key}: ([^;]+)`).exec(face)?.[1])
        .join(" "),
  );
  assert.ok(names.length > 0);
  assert.deepEqual(names, [...new Set(names)]);
});

// Excalidraw names one after each font. WeasyPrint then takes the spaces from
// it, which are so wide that the text leaves the drawing.
test("no drawing names an emoji font", () => {
  const drawings = globSync("public/images/**/*.svg");
  assert.ok(drawings.length > 0);
  const named = drawings.filter((file) =>
    /font-family[^>]*emoji/i.test(readFileSync(file, "utf8")),
  );
  assert.deepEqual(named, []);
});

test("the search index holds every post", () => {
  const { languages } = JSON.parse(
    readFileSync(path.join(DIST, "pagefind/pagefind-entry.json"), "utf8"),
  );
  assert.equal(languages.en.page_count, posts.length);
});

test("every internal link leads to a page and a place on it", () => {
  const dead: string[] = [];
  for (const [file, $] of pages) {
    const from = new URL(file.replace(/index\.html$/, ""), `${SITE}/`);
    for (const a of $("a[href]")) {
      const href = $(a).attr("href") ?? "";
      const url = new URL(href, from);
      if (url.origin !== SITE) continue;
      const target = fileOf(url.pathname);
      const id = decodeURIComponent(url.hash.slice(1));
      const $target = target && pages.get(target);
      const found =
        target &&
        (!id ||
          ($target && $target("[id]").is((_, el) => el.attribs.id === id)));
      if (!found) dead.push(`${file}: ${href}`);
    }
  }
  assert.deepEqual(dead, []);
});

test("every picture of the site exists", () => {
  const missing: string[] = [];
  for (const [file, $] of pages) {
    for (const img of $("img[src^='/']")) {
      const src = $(img).attr("src") ?? "";
      if (!fileOf(new URL(src, SITE).pathname)) missing.push(`${file}: ${src}`);
    }
  }
  assert.deepEqual(missing, []);
});

for (const slug of posts) {
  test(`the PDF of ${slug} holds what its page holds`, async (t) => {
    const $ = pages.get(`posts/${slug}/index.html`)!;
    const prose = $(".prose");
    const pdf = await readPdf(path.join(DIST, `posts/${slug}.pdf`));

    await t.test("words", () => {
      const printed = pdf.map((page) => page.text).join("");
      const lost = blocks($).filter((text) => !holds(printed, letters(text)));
      assert.deepEqual(lost, []);
    });

    await t.test("outside links", () => {
      const printed = new Set(pdf.flatMap((page) => page.links));
      const lost = prose
        .find("a[href^='http']")
        .toArray()
        .map((a) => new URL($(a).attr("href") ?? "").href)
        .filter((href) => !printed.has(href));
      assert.deepEqual(lost, []);
    });

    await t.test("text inside the margin", () => {
      const over = pdf.flatMap((page, index) =>
        page.items
          .filter((item) => item.right > RIGHT_EDGE + 2)
          .map((item) => `page ${index + 1}: ${item.text}`),
      );
      assert.deepEqual(over, []);
    });

    await t.test("pictures", () => {
      const raster = prose
        .find("img")
        .toArray()
        .filter((img) => !/\.svg($|\?)/.test($(img).attr("src") ?? ""));
      const printed = pdf.reduce((sum, page) => sum + page.pictures, 0);
      assert.ok(
        printed >= raster.length,
        `${printed} of ${raster.length} pictures are in the PDF`,
      );
    });

    await t.test("footnotes on the page that cites them", () => {
      const astray = prose
        .find(".footnote")
        .toArray()
        .filter((note) => {
          const cited = $(note).nextAll(":not(.footnote)").first();
          const mark = `href="#${$(note).attr("id")}"`;
          const before = load((cited.html() ?? "").split(mark)[0] ?? "");
          const end = letters(before.text()).slice(-30);
          const text = letters($(note).text());
          return !pdf.some(
            (page) =>
              end && page.text.includes(text) && page.text.includes(end),
          );
        })
        .map((note) => $(note).text());
      assert.deepEqual(astray, []);
    });
  });
}

/** The file that Vercel serves at a path, or undefined for a 404. */
function fileOf(pathname: string): string | undefined {
  const name = decodeURIComponent(pathname).replace(/^\/|\/$/g, "");
  return [name, path.posix.join(name, "index.html"), `${name}.html`].find(
    (file) => /\.\w+$/.test(file) && existsSync(path.join(DIST, file)),
  );
}

/** Letters and digits only: a PDF breaks lines and words where it needs to. */
function letters(text: string): string {
  return text.normalize("NFKC").replace(/[^A-Za-z0-9]/g, "");
}

const BLOCK =
  "p, li, h2, h3, h4, h5, td, th, pre, figcaption, blockquote, center, div, figure, section";

// What styles/print.css leaves out: demos, and the second copy of each note.
const SCREEN_ONLY = "iframe, .chapter-notes, .note-mark .narrow";

/** The text of a post, one string for each innermost block. */
function blocks($: ReturnType<typeof load>): string[] {
  const texts = new Map<unknown, string>();
  const read = (parent: Element, block: Element): void => {
    for (const node of parent.children) {
      if (node.type === "text") {
        texts.set(block, (texts.get(block) ?? "") + node.data);
      } else if (node.type === "tag" && !$(node).is(SCREEN_ONLY)) {
        read(node, $(node).is(BLOCK) ? node : block);
      }
    }
  };
  for (const prose of $(".prose")) read(prose, prose);
  return [...texts.values()].filter((text) => letters(text));
}

/** True if the text is there, whole or split where a page ends. */
function holds(
  printed: string,
  text: string,
  splits: number = Math.ceil(text.length / 700),
): boolean {
  if (printed.includes(text)) return true;
  if (splits === 0) return false;
  let low = 0;
  let high = text.length;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (printed.includes(text.slice(0, middle))) low = middle;
    else high = middle - 1;
  }
  return holds(printed, text.slice(low), splits - 1);
}

interface PdfPage {
  text: string;
  items: { text: string; right: number }[];
  links: string[];
  pictures: number;
}

async function readPdf(file: string): Promise<PdfPage[]> {
  const document = await getDocument({
    data: new Uint8Array(readFileSync(file)),
    verbosity: 0,
  }).promise;
  const read: PdfPage[] = [];
  for (let number = 1; number <= document.numPages; number++) {
    const page = await document.getPage(number);
    const [content, annotations, operators] = await Promise.all([
      page.getTextContent(),
      page.getAnnotations(),
      page.getOperatorList(),
    ]);
    const items = content.items
      .filter((item) => "str" in item)
      .filter((item) => item.str.trim())
      .map((item) => ({
        text: item.str,
        right: item.transform[4] + item.width,
      }));
    read.push({
      text: letters(items.map((item) => item.text).join("")),
      items,
      links: annotations.flatMap(({ unsafeUrl }) =>
        URL.canParse(unsafeUrl) ? [new URL(unsafeUrl).href] : [],
      ),
      pictures: operators.fnArray.filter((op) => op === OPS.paintImageXObject)
        .length,
    });
  }
  return read;
}
