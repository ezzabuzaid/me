import { SKIP, visit } from "unist-util-visit";

// The marker, and a title after it that fills the rest of its line.
const MARKER = /^\[!([A-Z]+)\][ \t]*(?:([^\n]*)\n)?/;

/**
 * The two remarks that are written as a quotation. The third kind, a footnote,
 * is about one sentence and is written [^name] (rehype-notes.ts).
 *
 * - "> [!NOTE] Title" is a sidenote: a thought about the paragraph before it,
 *   which a reader may skip. The title is optional.
 * - "> [!WARNING]" is a callout: what harms a reader who misses it.
 */
export function remarkRemarks() {
  return (tree, file) => {
    visit(tree, "blockquote", (node, index, parent) => {
      const [paragraph] = node.children;
      const [first] = paragraph?.children ?? [];
      if (paragraph?.type !== "paragraph" || first?.type !== "text") return;
      const match = MARKER.exec(first.value);
      if (!match) return;

      const [marker, kind, words] = match;
      const title = words?.trim();
      first.value = first.value.slice(marker.length);

      if (kind === "WARNING") {
        remark(node, "callout", title || "Warning");
        return;
      }
      if (kind !== "NOTE") {
        file.fail(
          `[!${kind}] is not a remark of this blog. Write [!NOTE] for a sidenote, or [!WARNING] for a callout.`,
          node,
        );
      }
      remark(node, "sidenote", title);

      // The two stay together: markdown.css sets the sidenote beside its
      // paragraph, or below it.
      const before = parent.children[index - 1];
      if (before?.type !== "paragraph") return;
      parent.children.splice(
        index - 1,
        2,
        element("div", { className: "noted" }, [before, node]),
      );
      return [SKIP, index];
    });
  };
}

function remark(node, className, title) {
  node.data = { hName: "aside", hProperties: { className } };
  if (!title) return;
  node.children.unshift(
    element("p", { className: "title" }, [{ type: "text", value: title }]),
  );
}

function element(hName, hProperties, children) {
  return { type: "element", children, data: { hName, hProperties } };
}
