import type { Element, Root } from "hast";

import { levelsOf, roman } from "./outline.ts";

/**
 * Marks for markdown.css what each title is, by the rule in outline.ts. A part
 * with chapters is only the label of its dotted line, and one without is a
 * title below it.
 */
export function rehypeParts() {
  return (tree: Root): void => {
    const titles = tree.children.filter(
      (node): node is Element =>
        node.type === "element" &&
        (node.tagName === "h2" || node.tagName === "h3"),
    );
    const levels = levelsOf(
      titles.map(({ tagName }) => (tagName === "h2" ? 2 : 3)),
    );
    let part = 0;
    titles.forEach((title, at) => {
      if (levels[at] === "section") title.properties.className = ["section"];
      if (levels[at] !== "part") return;
      part += 1;
      const hasChapters = levels[at + 1] === "chapter";
      title.properties.className = [
        "part",
        hasChapters ? "part-label" : "part-title",
      ];
      title.children = [
        {
          type: "element",
          tagName: "span",
          properties: { dataNumeral: roman(part) },
          children: title.children,
        },
      ];
    });
  };
}
