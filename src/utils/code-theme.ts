import type { ThemeRegistrationRaw } from "shiki";

/**
 * The colours of code: values in blue, what frames them in grey, the rest as
 * the text. Each colour has a contrast of at least 4.5 to 1 on its panel.
 */
function quiet(
  type: "light" | "dark",
  { text, soft, value }: Record<"text" | "soft" | "value", string>,
): ThemeRegistrationRaw {
  return {
    name: `quiet-${type}`,
    type,
    colors: { "editor.foreground": text, "editor.background": "#00000000" },
    settings: [
      { settings: { foreground: text } },
      {
        scope: [
          "comment",
          "punctuation.definition.comment",
          "keyword",
          "storage",
          "punctuation.definition.tag",
        ],
        settings: { foreground: soft },
      },
      {
        scope: [
          "string",
          "constant.numeric",
          "constant.language",
          "constant.character",
          "support.type.primitive",
          "support.type.builtin",
        ],
        settings: { foreground: value },
      },
      // Code inside a template string is not a string.
      {
        scope: ["meta.template.expression", "meta.embedded"],
        settings: { foreground: text },
      },
    ],
  };
}

export const codeTheme = {
  light: quiet("light", { text: "#0d0d0d", soft: "#6b6966", value: "#1f5f99" }),
  dark: quiet("dark", { text: "#f2f2f2", soft: "#a3a19d", value: "#8dbde8" }),
};
