import type { ThemeRegistration } from "shiki";

const color = (name: string) => ({ foreground: `var(--code-${name})` });

// More specific TextMate scopes below undo broad rules for calls and word operators.
export const codeTheme = {
  name: "site",
  type: "dark",
  colors: {
    "editor.foreground": "var(--text)",
    "editor.background": "var(--code-bg)",
  },
  tokenColors: [
    {
      scope: ["punctuation", "meta.brace", "keyword.operator"],
      settings: color("punctuation"),
    },
    {
      scope: [
        "keyword.operator.new",
        "keyword.operator.expression",
        "keyword.operator.word",
        "keyword.operator.logical.python",
        "meta.template.expression",
      ],
      settings: { foreground: "var(--text)" },
    },
    {
      scope: ["string", "punctuation.definition.string"],
      settings: color("string"),
    },
    {
      scope: ["markup.inserted", "punctuation.definition.inserted"],
      settings: color("string"),
    },
    {
      scope: ["markup.deleted", "punctuation.definition.deleted"],
      settings: color("error"),
    },
    {
      scope: ["constant", "punctuation.definition.constant"],
      settings: color("constant"),
    },
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: color("comment"),
    },
    {
      scope: [
        "meta.definition.function entity.name.function",
        "meta.definition.method entity.name.function",
        "meta.definition.variable entity.name.function",
        "meta.function.python entity.name.function",
        "meta.function.definition entity.name.function",
        "entity.name.function.go",
        "entity.name.type.alias",
        "entity.name.type.class",
        "entity.name.type.interface",
        "entity.name.type.enum",
        "entity.name.type.struct",
        "entity.name.type.trait",
        "entity.name.section",
      ],
      settings: color("definition"),
    },
  ],
} satisfies ThemeRegistration;
