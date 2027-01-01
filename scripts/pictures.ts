// Shows what a change does to the look of the site: every page and PDF of the
// live site against the build in dist/. It needs agent-browser on the PATH.
//
//   npm run build && npm run pictures [-- <before> [<after>]]
//
// A side is an address or a folder. The report holds only the differences.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, globSync, statSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { text } from "node:stream/consumers";

import { createCanvas } from "@napi-rs/canvas";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import sharp from "sharp";

const OUT = path.resolve("node_modules/.cache/pictures");
const BROWSERS = 8;
const VIEWS = [
  { name: "desktop", width: 1440, height: 900, theme: "light" },
  { name: "phone", width: 390, height: 844, theme: "dark" },
];
// Two differences closer than this are one difference in the report.
const GAP = 60;
// How far, of 255, a colour may be off in a part that only moved.
const MIX = 24;

// Movement and other sites' content differ on every visit.
const STILL = `(async () => {
  document.documentElement.dataset.theme = THEME;
  document.head.insertAdjacentHTML("beforeend", "<style>*,*::before,*::after{animation:none!important;transition:none!important}iframe,img[src*='.gif']{visibility:hidden!important}</style>");
  await document.fonts.ready;
  await Promise.all([...document.images].map((img) => { img.loading = "eager"; return img.decode().catch(() => {}); }));
  // A picture of 210.4 pixels puts all that follows between two rows.
  const sizes = [...document.images].map((img) => [img, Math.round(img.getBoundingClientRect().height)]);
  for (const [img, height] of sizes) img.style.height = height + "px";

  // Text that is too close in colour to what is behind it (WCAG AA).
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const over = (colour, back) => {
    pen.fillStyle = "rgb(" + back.join(" ") + ")";
    pen.fillRect(0, 0, 1, 1);
    pen.fillStyle = colour;
    pen.fillRect(0, 0, 1, 1);
    return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const behind = (e) => {
    const chain = [];
    for (let at = e; at; at = at.parentElement) chain.unshift(getComputedStyle(at));
    if (chain.some((style) => style.backgroundImage !== "none" || style.opacity !== "1")) return null;
    return chain.reduce((back, style) => over(style.backgroundColor, back), [255, 255, 255]);
  };
  const light = (rgb) => {
    const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const faint = new Map();
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const e = texts.currentNode.parentElement;
    const words = texts.currentNode.data.trim();
    if (!words || !e.checkVisibility({ visibilityProperty: true }) || e.closest("script, style, [aria-hidden=true], .sr-only, svg")) continue;
    const back = behind(e);
    if (!back) continue;
    const style = getComputedStyle(e);
    const [a, b] = [light(over(style.color, back)), light(back)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    if (ratio >= (parseFloat(style.fontSize) >= 24 ? 3 : 4.5)) continue;
    const key = style.color + " on rgb(" + back.join(", ") + ")";
    if (!faint.has(key)) faint.set(key, ratio.toFixed(1) + " to 1, " + key + ': "' + words.slice(0, 40).replaceAll("\\n", " ") + '"');
  }
  // A reader may set larger text. At twice the size nothing may leave the page.
  const root = document.documentElement;
  for (const size of ["100%", "200%"]) {
    root.style.fontSize = size;
    const beyond = root.scrollWidth - root.clientWidth;
    if (beyond > 0) faint.set(size, "text at " + size + " is " + beyond + "px wider than a " + root.clientWidth + "px window");
  }
  root.style.fontSize = "";
  return "FAINT" + JSON.stringify([...faint.values()]) + "TNIAF";
})()`;

type View = (typeof VIEWS)[number];

type Browser = (args: string[], input?: string) => Promise<string>;

interface Job {
  page: string;
  /** None for a PDF, which no browser takes. */
  view: View | undefined;
}

interface Picture {
  data: Buffer;
  width: number;
  height: number;
  rows: string[];
  faint?: string[];
}

interface Change {
  page: string;
  note: string;
  file?: string;
  /** The same for the same change on another page. */
  key: string;
}

const [before, after] = await Promise.all([
  side(process.argv[2] ?? "https://ezz.sh"),
  side(process.argv[3] ?? "dist"),
]);
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const files = globSync("**/index.html", { cwd: "dist" }).sort();
const pages = files.map((file) => `/${file.replace(/\/?index\.html$/, "")}`);
const pdfs = globSync("posts/*.pdf", { cwd: "dist" }).sort();
const jobs: Job[] = [
  ...pages.flatMap((page) => VIEWS.map((view) => ({ page, view }))),
  ...pdfs.map((file) => ({ page: `/${file}`, view: undefined })),
];
const changes: Change[] = [];
/** Each faint text of the "after" side, with the first page that has it. */
const faint = new Map<string, string>();

await Promise.all(
  Array.from({ length: BROWSERS }, (_, worker) => takeJobs(worker)),
);
before.close();
after.close();

changes.sort((a, b) => a.page.localeCompare(b.page, "en", { numeric: true }));
await writeFile(path.join(OUT, "index.html"), report(changes));
const changed = new Set(changes.map(({ page }) => page));
const groups = Map.groupBy(changes, ({ key }) => key);
console.log(
  `${changed.size} of ${pages.length * VIEWS.length + pdfs.length} pictures changed, in ${groups.size} different ways`,
);
for (const group of groups.values())
  console.log(`  ${title(group)}: ${group[0]!.note}`);
console.log(path.join(OUT, "index.html"));
console.log(`${faint.size} kinds of text are hard to read`);
for (const finding of faint.values()) console.log(`  ${finding}`);
process.exitCode = faint.size ? 1 : 0;

/** One worker: a browser of its own, which takes jobs until none are left. */
async function takeJobs(worker: number): Promise<void> {
  const session = `pictures-${process.pid}-${worker}`;
  // Chrome lets one browser at a time use a profile, and the default one may
  // be signed in.
  const profile = await mkdtemp(path.join(tmpdir(), "pictures-"));
  const browser: Browser = (args, input) =>
    run(
      "agent-browser",
      ["--session", session, "--profile", profile, ...args],
      input,
    );
  try {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      // A picture from another site may load late once. A change stays.
      const first = await look(job, browser, worker);
      changes.push(
        ...(first.length ? await look(job, browser, worker) : first),
      );
    }
  } finally {
    await browser(["close"]);
    await rm(profile, { recursive: true, force: true, maxRetries: 5 });
    for (const name of ["before", "after"]) {
      await rm(screenshotFile(worker, name), { force: true });
    }
  }
}

function screenshotFile(worker: number, name: string): string {
  return path.join(OUT, `${worker}-${name}.png`);
}

/** Takes both sides of one job, and notes the faint text of the "after" one. */
async function look(
  { page, view }: Job,
  browser: Browser,
  worker: number,
): Promise<Change[]> {
  const take = (origin: string, name: string) =>
    view
      ? photograph(browser, origin + page, view, screenshotFile(worker, name))
      : printed(origin + page);
  const was = await take(before.origin, "before");
  const is = await take(after.origin, "after");
  for (const finding of is?.faint ?? []) {
    const colours = finding.replace(/: ".*$/s, "");
    if (!faint.has(colours))
      faint.set(colours, `${page} ${view?.theme}: ${finding}`);
  }
  return compare(`${page} ${view?.name ?? ""}`.trim(), was, is);
}

/** An address as it is, or a folder served the way Vercel serves it. */
async function side(where: string): Promise<{ origin: string; close(): void }> {
  if (URL.canParse(where))
    return { origin: where.replace(/\/$/, ""), close() {} };
  const types: Record<string, string> = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "text/javascript",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".gif": "image/gif",
    ".woff2": "font/woff2",
    ".pdf": "application/pdf",
  };
  const server = createServer(async (request, response) => {
    const name = decodeURIComponent(
      new URL(request.url ?? "/", "http://x").pathname,
    );
    const file = [name, `${name}/index.html`]
      .map((option) => path.join(where, option))
      .find((option) => existsSync(option) && statSync(option).isFile());
    response.writeHead(file ? 200 : 404, {
      "Content-Type":
        types[path.extname(file ?? "")] ?? "application/octet-stream",
    });
    response.end(file && (await readFile(file)));
  });
  const { promise, resolve } = Promise.withResolvers<void>();
  server.listen(0, "127.0.0.1", resolve);
  await promise;
  const { port } = server.address() as { port: number };
  return {
    origin: `http://127.0.0.1:${port}`,
    close() {
      server.close();
      server.closeAllConnections();
    },
  };
}

async function photograph(
  browser: Browser,
  url: string,
  view: View,
  file: string,
): Promise<Picture | undefined> {
  const { status } = await fetch(url, { method: "HEAD" });
  if (status === 404) return undefined;
  if (status !== 200) throw new Error(`${url}: ${status}`);
  const output = await browser(
    ["batch", "--bail"],
    JSON.stringify([
      ["set", "viewport", `${view.width}`, `${view.height}`],
      ["open", url],
      ["eval", STILL.replace("THEME", JSON.stringify(view.theme))],
      ["screenshot", "--full", file],
    ]),
  );
  const { data, info } = await sharp(file, { limitInputPixels: false })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const found = /FAINT(.*)TNIAF/s.exec(output)?.[1];
  if (!found) throw new Error(`${url}: no answer about its text\n${output}`);
  // The browser tool prints an answer as JSON, so its quotes are escaped.
  const list: string[] = JSON.parse(
    found.startsWith('[\\"') ? JSON.parse(`"${found}"`) : found,
  );
  return { ...picture(data, info.width, info.height), faint: list };
}

/** The pages of a PDF, one under the other. */
async function printed(url: string): Promise<Picture | undefined> {
  const response = await fetch(url);
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const pdf = await getDocument({
    data: new Uint8Array(await response.arrayBuffer()),
    verbosity: 0,
  }).promise;
  const sheets: Buffer[] = [];
  let width = 0;
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const viewport = page.getViewport({ scale: 1.25 });
    const canvas = createCanvas(
      Math.floor(viewport.width),
      Math.floor(viewport.height),
    );
    await page.render({ canvas: canvas as never, viewport }).promise;
    width = canvas.width;
    sheets.push(
      await sharp(canvas.toBuffer("image/png")).removeAlpha().raw().toBuffer(),
    );
  }
  const data = Buffer.concat(sheets);
  return picture(data, width, data.length / (width * 3));
}

function picture(data: Buffer, width: number, height: number): Picture {
  const rows = Array.from({ length: height }, (_, y) =>
    createHash("md5")
      .update(data.subarray(y * width * 3, (y + 1) * width * 3))
      .digest("base64url"),
  );
  return { data, width, height, rows };
}

async function compare(
  page: string,
  was?: Picture,
  is?: Picture,
): Promise<Change[]> {
  if (!is) return was ? [{ page, note: "gone", key: "gone" }] : [];
  if (!was) return [{ page, note: "new", key: "new" }];
  // Rows of pixels are compared as lines of text are, so a part that only
  // moved down is not a difference.
  const base = path.join(OUT, page.replaceAll(/[^\w-]+/g, "_"));
  await writeFile(`${base}.was`, `${was.rows.join("\n")}\n`);
  await writeFile(`${base}.is`, `${is.rows.join("\n")}\n`);
  const diff = await run(
    "git",
    ["diff", "--no-index", "--no-color", "-U0", `${base}.was`, `${base}.is`],
    undefined,
    [0, 1],
  );
  await Promise.all([rm(`${base}.was`), rm(`${base}.is`)]);

  const places: { was: [number, number]; is: [number, number] }[] = [];
  for (const [, a, al = "1", b, bl = "1"] of diff.matchAll(
    /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm,
  )) {
    // An empty side names the line before it.
    const from = (start: string, length: string) =>
      Number(start) - (length === "0" ? 0 : 1);
    const next = {
      was: [from(a!, al), from(a!, al) + Number(al)] as [number, number],
      is: [from(b!, bl), from(b!, bl) + Number(bl)] as [number, number],
    };
    if (next.is[0] !== next.was[0] && onlyMoved(was, is, next.was, next.is))
      continue;
    const last = places.at(-1);
    if (
      last &&
      next.is[0] - last.is[1] < GAP &&
      next.was[0] - last.was[1] < GAP
    ) {
      last.was[1] = next.was[1];
      last.is[1] = next.is[1];
    } else places.push(next);
  }

  return Promise.all(
    places.map(async (place, index) => {
      const file = `${path.basename(base)}-${index + 1}.png`;
      const [left, right] = await Promise.all([
        crop(was, place.was),
        crop(is, place.is),
      ]);
      await sharp({
        create: {
          width: was.width + is.width + 20,
          height: Math.max(left.height, right.height),
          channels: 3,
          background: "#c33",
        },
      })
        .composite([
          { input: left.png, left: 0, top: 0 },
          { input: right.png, left: was.width + 20, top: 0 },
        ])
        .png()
        .toFile(path.join(OUT, file));
      const key = createHash("md5")
        .update(was.rows.slice(...place.was).join())
        .update("|")
        .update(is.rows.slice(...place.is).join())
        .digest("hex");
      return { page, note: `rows ${place.is[0]} to ${place.is[1]}`, file, key };
    }),
  );
}

/**
 * True if the part is the same but sits a fraction of a pixel higher or lower.
 * The browser then mixes each pixel from the ones above and below it.
 */
function onlyMoved(
  was: Picture,
  is: Picture,
  [wasStart, wasEnd]: [number, number],
  [start, end]: [number, number],
): boolean {
  if (end - start !== wasEnd - wasStart || was.width !== is.width) return false;
  const stride = is.width * 3;
  for (let row = 0; row < end - start; row++) {
    for (let x = 0; x < stride; x++) {
      const at = (wasStart + row) * stride + x;
      const here = was.data[at]!;
      const above = was.data[at - stride] ?? here;
      const below = was.data[at + stride] ?? here;
      const now = is.data[(start + row) * stride + x]!;
      if (now < Math.min(here, above, below) - MIX) return false;
      if (now > Math.max(here, above, below) + MIX) return false;
    }
  }
  return true;
}

async function crop(
  from: Picture,
  [start, end]: [number, number],
): Promise<{ png: Buffer; height: number }> {
  const top = Math.max(0, start - GAP);
  const height = Math.min(from.height, end + GAP, top + 1600) - top;
  const png = await sharp(from.data, {
    raw: { width: from.width, height: from.height, channels: 3 },
    limitInputPixels: false,
  })
    .extract({ left: 0, top, width: from.width, height })
    .png()
    .toBuffer();
  return { png, height };
}

function title(group: Change[]): string {
  const more = group.length - 1;
  return group[0]!.page + (more ? ` and ${more} more` : "");
}

function report(list: Change[]): string {
  const groups = [...Map.groupBy(list, ({ key }) => key).values()];
  return `<!doctype html><meta charset="utf-8"><title>What changed</title>
<style>body{font:16px/1.5 system-ui;margin:32px;background:#eee}img{max-width:100%;display:block;margin:8px 0}section{margin:40px 0}h2{font-size:18px;margin:0}</style>
<h1>${groups.length} changes. Before is on the left, after on the right.</h1>
${groups
  .map(
    (group) => `<section><h2>${title(group)}</h2>
${group[0]!.file ? `<img loading="lazy" src="${group[0]!.file}" alt="">` : `<p>${group[0]!.note}</p>`}
${group.length > 1 ? `<details><summary>All ${group.length}</summary>${group.map(({ page }) => page).join("<br>")}</details>` : ""}</section>`,
  )
  .join("\n")}`;
}

function run(
  program: string,
  args: string[],
  input?: string,
  codes = [0],
): Promise<string> {
  const child = spawn(program, args, { stdio: ["pipe", "pipe", "pipe"] });
  // A program that reads no input may end before this is written. Its exit code
  // says whether it failed.
  child.stdin.on("error", () => {});
  child.stdin.end(input);
  const { promise, resolve, reject } = Promise.withResolvers<string>();
  const output = Promise.all([text(child.stdout), text(child.stderr)]);
  child.on("error", reject);
  child.on("close", async (code) => {
    const [out, error] = await output;
    if (codes.includes(code ?? -1)) resolve(out);
    else
      reject(
        new Error(`${program} ${args.join(" ")}: ${code}\n${out}${error}`),
      );
  });
  return promise;
}
