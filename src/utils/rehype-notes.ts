import { SKIP, visit } from "unist-util-visit";

import type { Element, ElementContent, Root } from "hast";

/**
 * Puts each Markdown footnote ([^name]) where Notion's "A new shape for work"
 * has it: beside its paragraph, and, for a window without a margin, at the end
 * of its chapter. Both are in the page and markdown.css shows one of them.
 */
export function rehypeNotes() {
  return (tree: Root): void => {
    const list = tree.children.findIndex(
      (node) => node.type === "element" && "dataFootnotes" in node.properties,
    );
    if (list < 0) return;
    const [section] = tree.children.splice(list, 1);
    const texts = new Map<string, ElementContent[]>();
    visit(section as Element, "element", (node) => {
      if (node.tagName === "li")
        texts.set(`#${node.properties.id}`, textOf(node));
    });

    const placed: Root["children"] = [];
    let waiting: Element[] = [];
    let number = 0;
    const endChapter = () => {
      if (waiting.length)
        placed.push(
          element(
            "div",
            { className: ["chapter-notes"], dataPagefindIgnore: "" },
            waiting,
          ),
        );
      waiting = [];
    };
    for (const block of tree.children) {
      if (block.type === "element" && /^h[23]$/.test(block.tagName))
        endChapter();
      visit(block, "element", (node, index, parent) => {
        const [link] = node.children;
        if (node.tagName !== "sup" || link?.type !== "element")
          return undefined;
        const text = texts.get(String(link.properties.href));
        if (!text || !parent || index === undefined) return undefined;
        number += 1;
        const mark = (className: string, id: string) =>
          element("a", { className: [className], href: `#${id}-${number}` }, [
            { type: "text", value: String(number) },
          ]);
        parent.children[index] = element("sup", { className: ["note-mark"] }, [
          mark("wide", "aside"),
          mark("narrow", "note"),
        ]);
        const body: ElementContent[] = [
          { type: "text", value: `${number}. ` },
          ...text,
        ];
        placed.push(
          element("aside", { className: ["footnote"], id: `aside-${number}` }, [
            element("p", {}, body),
          ]),
        );
        waiting.push(
          element("p", { id: `note-${number}` }, structuredClone(body)),
        );
        return SKIP;
      });
      placed.push(block);
    }
    endChapter();
    tree.children = placed;
  };
}

/** The note without the link back that Markdown adds. */
function textOf(item: Element): ElementContent[] {
  return item.children
    .flatMap((child) =>
      child.type === "element" && child.tagName === "p" ? child.children : [],
    )
    .filter(
      (child) =>
        !(
          child.type === "element" && "dataFootnoteBackref" in child.properties
        ),
    );
}

function element(
  tagName: string,
  properties: Element["properties"],
  children: ElementContent[],
): Element {
  return { type: "element", tagName, properties, children };
}
