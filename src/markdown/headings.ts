import type { MarkdownIt } from "markdown-it";

// Unlike markdown-it-attrs, this rule must leave trailing {...} in paragraphs intact.
const HEADING_ID = /\s*\{#([\w-]+)\}\s*$/;
function slug(text: string): string {
  const words = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-");
  return words.replace(/^-|-$/g, "");
}

function headingId(
  text: string,
  named: string | undefined,
  used: Set<string | undefined>,
): string {
  const base = named ?? slug(text);
  let id = base;
  for (let n = 1; !named && used.has(id); n++) id = `${base}-${n}`;
  return id;
}

export function headings(md: MarkdownIt): void {
  md.core.ruler.push("heading_link", (state) => {
    const headings = state.tokens.flatMap((open, i) => {
      if (open.type !== "heading_open") return [];
      const inline = state.tokens[i + 1];
      const last = inline.children?.at(-1);
      const match = last?.type === "text"
        ? last.content.match(HEADING_ID)
        : null;
      if (last && match) last.content = last.content.slice(0, match.index);
      return [{ open, inline, named: match?.[1] }];
    });
    // Reserve named ids first so an earlier heading cannot take one as its slug.
    const used = new Set(headings.map((h) => h.named));
    for (const { open, inline, named } of headings) {
      const text = inline.children?.map((c) => c.content).join("") ?? "";
      const id = headingId(text, named, used);
      if (!id) continue;
      used.add(id);
      open.attrSet("id", id);
      if (open.tag === "h1") continue;
      const link = new state.Token("link_open", "a", 1);
      link.attrSet("href", "#" + id);
      link.attrSet("class", "heading-link");
      link.attrSet("aria-label", "Link to this section");
      link.attrSet("data-copied", "link copied");
      inline.children?.push(link, new state.Token("link_close", "a", -1));
    }
  });
}
