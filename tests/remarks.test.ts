import assert from "node:assert/strict";
import { test } from "node:test";

import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { load } from "cheerio";

import { remarkRemarks } from "../src/utils/remark.mjs";

async function render(markdown: string) {
  const processor = await createMarkdownProcessor({
    remarkPlugins: [remarkRemarks],
  });
  return load((await processor.render(markdown)).code);
}

test("[!NOTE] is a sidenote, and the words after it are its title", async () => {
  const $ = await render(
    "> [!NOTE] The division of labor\n> I handle the voice.",
  );
  assert.equal($(".sidenote .title").text(), "The division of labor");
  assert.equal($(".sidenote p").last().text().trim(), "I handle the voice.");
});

test("a sidenote without a title has only its text", async () => {
  const $ = await render(
    "> [!NOTE]\n> It [hides](https://ezz.sh) the problem.",
  );
  assert.equal($(".sidenote").text().trim(), "It hides the problem.");
});

test("text on the line of the marker that goes on with a link is no title", async () => {
  const $ = await render("> [!NOTE] See [the guide](https://ezz.sh) first.");
  assert.equal($(".sidenote .title").length, 0);
  assert.equal($(".sidenote").text().trim(), "See the guide first.");
});

test("a sidenote stays with the paragraph before it", async () => {
  const $ = await render("One.\n\n> [!NOTE]\n> About one.\n\nTwo.");
  const pair = $(".sidenote").parent();
  assert.equal(pair.attr("class"), "noted");
  assert.equal(pair.children("p").text(), "One.");
});

test("a sidenote that opens a section stands alone", async () => {
  const $ = await render("## Title\n\n> [!NOTE]\n> About the section.\n\nOne.");
  assert.equal($(".noted").length, 0);
  assert.equal($(".sidenote").length, 1);
});

test("[!WARNING] is a callout, in its place in the text", async () => {
  const $ = await render("One.\n\n> [!WARNING]\n> This deletes your data.");
  assert.equal($(".callout .title").text(), "Warning");
  assert.equal($(".callout p").last().text().trim(), "This deletes your data.");
  assert.equal($(".noted").length, 0);
});

test("any other marker stops the build and names the two that exist", async () => {
  await assert.rejects(
    render("> [!TIP]\n> Text."),
    /\[!TIP\].*\[!NOTE\].*\[!WARNING\]/s,
  );
});

test("a plain quotation stays one", async () => {
  const $ = await render("> The real enemy of the human race.");
  assert.equal($("blockquote").length, 1);
});
