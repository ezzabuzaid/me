import { execFile } from "node:child_process";
import path from "node:path";

import { format } from "date-fns";

import { AUTHOR, SITE } from "~/config/seo";

import type { CollectionEntry } from "astro:content";

const ROOT = process.cwd();

/**
 * Sets a post as a PDF with WeasyPrint, which must be on the PATH: unlike a
 * browser it puts footnotes at the foot of the page. vercel.json installs it
 * for the deploy. The layout is styles/print.css.
 */
export function renderPdf(
  { id, data }: CollectionEntry<"posts">,
  body: string,
): Promise<Buffer> {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>${escapeHtml(data.title)}</title>
    <meta name="author" content="${AUTHOR.name}">
    <meta name="description" content="${escapeHtml(data.description)}">
    <link rel="stylesheet" href="file://${path.join(ROOT, "src/styles/print.css")}">
  </head>
  <body>
    <h1>${escapeHtml(data.title)}</h1>
    <p class="description">${escapeHtml(data.description)}</p>
    <p class="byline">${AUTHOR.name} · ${format(data.publishedAt, "d MMMM yyyy")}</p>
    ${forPaper(body)}
  </body>
</html>`;

  return new Promise((resolve, reject) => {
    const child = execFile(
      "weasyprint",
      ["--quiet", "--base-url", `${SITE.url}/posts/${id}`, "-", "-"],
      { encoding: "buffer", maxBuffer: 64 * 1024 * 1024 },
      (error, pdf) => (error ? reject(error) : resolve(pdf)),
    );
    // A missing program closes the pipe; execFile's callback reports it.
    child.stdin?.on("error", () => {});
    child.stdin?.end(html);
  });
}

/**
 * Images come from this checkout, a live demo becomes its address, and a
 * footnote follows its mark, so that both are on one page.
 */
function forPaper(body: string): string {
  const notes = new Map<string, string>();
  return body
    .replace(
      /<aside class="footnote" id="([^"]+)"><p>(.*?)<\/p><\/aside>/gs,
      (_, id: string, text: string) => {
        notes.set(id, text);
        return "";
      },
    )
    .replace(
      /<sup class="note-mark"><a class="wide" href="#([^"]+)">.*?<\/sup>/gs,
      (mark, id: string) =>
        `${mark}<span class="footnote">${notes.get(id)}</span>`,
    )
    .replaceAll('src="/', `src="file://${path.join(ROOT, "public")}/`)
    .replace(
      /<iframe[^>]*\ssrc="([^"]+)"[^>]*>.*?<\/iframe>/gs,
      '<p><a href="$1">$1</a></p>',
    );
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}
