import {
  type BundledLanguage,
  bundledLanguages,
  createHighlighter,
  type ShikiTransformer,
} from "shiki";
import { codeTheme } from "./code_theme.ts";

const UNNUMBERED = new Set(
  ("text txt plaintext plain markdown md console shell bash sh zsh shellsession output log diff " +
    "patch json jsonc yaml yml toml ini csv tsv").split(" "),
);

// The selectors in ../code_blocks/ depend on these line ids and data-lines.
const lineLinks = (prefix: string, lines: number): ShikiTransformer => ({
  pre(node) {
    node.properties["data-lines"] = prefix;
    node.properties.style += `;--ln-digits:${String(lines).length}`;
  },
  line(node, n) {
    node.properties.id = `${prefix}-${n}`;
    node.children.unshift({
      type: "element",
      tagName: "a",
      properties: {
        class: "ln",
        href: `#${prefix}-${n}`,
        "aria-label": `Line ${n}`,
      },
      children: [{ type: "text", value: String(n) }],
    });
  },
});

const highlighter = await createHighlighter({ themes: [codeTheme], langs: [] });

const known = (lang: string): lang is BundledLanguage =>
  Object.hasOwn(bundledLanguages, lang);

// markdown-it renders synchronously, so a page's languages are loaded before it is rendered.
export async function loadLanguages(langs: Iterable<string>): Promise<void> {
  const loaded = new Set(highlighter.getLoadedLanguages());
  const missing = [...langs].filter(known).filter((lang) => !loaded.has(lang));
  await highlighter.loadLanguage(...new Set(missing));
}

export function highlightCode(
  source: string,
  lang: string,
  prefix: string,
): string {
  const code = source.replace(/\n$/, "");
  const numbered = known(lang) && !UNNUMBERED.has(lang);
  const lines = code.split("\n").length;
  const transformers = numbered ? [lineLinks(prefix, lines)] : [];
  const pre = highlighter.codeToHtml(code, {
    lang: known(lang) ? lang : "text",
    theme: codeTheme.name,
    transformers,
  });
  return `<div class="code">${pre}</div>`;
}
