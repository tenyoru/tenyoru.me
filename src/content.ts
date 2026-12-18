import { markdownToHtml } from "./markdown/mod.ts";

const CONTENT = new URL("../content/", import.meta.url);

export type Meta = Record<string, string | undefined>;

// Front matter is plain `key: value` lines between two `---` lines, not full YAML.
export function splitFrontMatter(text: string): [Meta, string] {
  const [matched, lines] = text.match(/^---\n(.*?)\n---\n/s) ?? [];
  if (!matched) return [{}, text];
  const meta: Meta = {};
  for (const line of lines.split("\n")) {
    const colon = line.indexOf(": ");
    if (colon < 0) throw new Error(`front matter is not "key: value": ${line}`);
    const value = line.slice(colon + 2).trim();
    meta[line.slice(0, colon)] = value.replace(/^(["'])(.*)\1$/, "$2");
  }
  return [meta, text.slice(matched.length)];
}

export async function readContent(name: string) {
  const text = await Deno.readTextFile(new URL(`${name}.md`, CONTENT));
  const [meta, markdown] = splitFrontMatter(text);
  return { meta, html: () => markdownToHtml(markdown) };
}

export async function contentNames(directory: string): Promise<string[]> {
  const files = await Array.fromAsync(
    Deno.readDir(new URL(`${directory}/`, CONTENT)),
  );
  return files.filter(({ name }) => name.endsWith(".md"))
    .map(({ name }) => name.slice(0, -".md".length));
}
