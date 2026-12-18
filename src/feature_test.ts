import { assert, assertEquals } from "@std/assert";
import { BLOG } from "./blog/mod.tsx";
import { CODE_BLOCKS } from "./code_blocks/mod.ts";
import { inline } from "./feature.ts";
import { HEADING_LINKS } from "./heading_links/mod.ts";
import { NAVIGATION } from "./navigation/mod.ts";
import { PAGE } from "./page/mod.ts";
import { reload } from "./reload.client.ts";
import { SELECTION } from "./selection/mod.ts";
import { SIDE } from "./side/mod.tsx";

async function* clientFiles(dir: URL): AsyncGenerator<URL> {
  for await (const entry of Deno.readDir(dir)) {
    if (entry.isDirectory) yield* clientFiles(new URL(`${entry.name}/`, dir));
    else if (entry.name.endsWith(".client.ts")) yield new URL(entry.name, dir);
  }
}

Deno.test("client files contain only a self-contained exported function", async () => {
  let count = 0;
  for await (const file of clientFiles(new URL("./", import.meta.url))) {
    const name = file.pathname.split("/src/").at(-1);
    const source = await Deno.readTextFile(file);
    assert(!/^\s*import (?!type\b)/m.test(source), `${name} imports code`);
    const topLevel = source.split("\n").filter((line) =>
      line && !/^\s|^\/\/|^[})]|^import type .*;$/.test(line)
    );
    assertEquals(topLevel.length, 1, `${name} has extra top-level code`);
    assert(/^export function \w+\(/.test(topLevel[0]), name);
    count++;
  }
  assert(count > 0);
});

Deno.test("inlined client scripts are valid JavaScript", () => {
  for (
    const script of [
      PAGE.script,
      SELECTION.script,
      CODE_BLOCKS.script,
      HEADING_LINKS.script,
      BLOG.script,
      SIDE.script,
      NAVIGATION.script,
      inline(reload, "boot"),
    ]
  ) {
    assert(script);
    new Function(script);
  }
});

Deno.test("inline passes JSON arguments in order", () => {
  const script = inline(
    (text: string, value: number) => [text, value],
    'quoted"\n',
    8,
  );
  assertEquals(new Function(`return ${script}`)(), ['quoted"\n', 8]);
});

Deno.test("inline passes a function as its source", () => {
  const script = inline(
    (double: (n: number) => number, n: number) => double(n),
    (n: number) => n * 2,
    21,
  );
  assertEquals(new Function(`return ${script}`)(), 42);
});
