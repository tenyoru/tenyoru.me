import MarkdownIt from "markdown-it";
import footnote from "markdown-it-footnote";
import taskLists from "markdown-it-task-lists";
import { headings } from "./headings.ts";
import { highlightCode, loadLanguages } from "./highlight.ts";
import { SITE } from "../site.ts";

type RenderEnv = { codeBlocks: number };

const md = new MarkdownIt({ html: true, typographer: true })
  .use(footnote)
  .use(taskLists)
  .use(headings);

md.renderer.rules.link_open = (tokens, idx, options, _env, self) => {
  const url = URL.parse(String(tokens[idx].attrGet("href")), SITE);
  const otherSite = url?.host && url.host !== new URL(SITE).host;
  if (otherSite || url?.protocol === "mailto:") {
    tokens[idx].attrSet("target", "_blank");
    tokens[idx].attrSet("rel", "noopener");
  }
  return self.renderToken(tokens, idx, options);
};

// Named line ids keep links stable when blocks are inserted above them.
const FENCE_INFO = /^(\S*)\s*(?:\{#([\w-]+)\})?/;
const fenceInfo = (info: string) => {
  const [, lang = "", name] = info.trim().match(FENCE_INFO) ?? [];
  return { lang, name };
};

md.renderer.rules.fence = md.renderer.rules.code_block = (
  tokens,
  idx,
  _options,
  env,
) => {
  const token = tokens[idx];
  const info = token.type === "fence" ? token.info : "text";
  const { lang, name } = fenceInfo(info);
  const n = ++(env as RenderEnv).codeBlocks;
  const prefix = name ?? `code-${n}`;
  return highlightCode(token.content, lang, prefix) + "\n";
};

md.renderer.rules.footnote_caption = (tokens, idx) => {
  const { id, subId } = tokens[idx].meta as { id: number; subId: number };
  const suffix = subId > 0 ? `:${subId}` : "";
  return String(id + 1) + suffix;
};

export async function markdownToHtml(markdown: string): Promise<string> {
  const env: RenderEnv = { codeBlocks: 0 };
  const tokens = md.parse(markdown, env);
  const fences = tokens.filter((token) => token.type === "fence");
  const languages = fences.map((token) => fenceInfo(token.info).lang);
  await loadLanguages(languages);
  return md.renderer.render(tokens, md.options, env);
}
