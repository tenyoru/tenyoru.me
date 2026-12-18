import { assertEquals, assertThrows } from "@std/assert";
import { splitFrontMatter } from "./content.ts";

Deno.test("front matter is split from the Markdown", () => {
  const text = '---\ntitle: "Links: a list"\ndate: 2026-01-02\n---\n\n# Body\n';
  assertEquals(splitFrontMatter(text), [
    { title: "Links: a list", date: "2026-01-02" },
    "\n# Body\n",
  ]);
  assertEquals(splitFrontMatter("# Body\n\n---\n"), [{}, "# Body\n\n---\n"]);
  assertThrows(() => splitFrontMatter("---\ntitle\n---\n"));
});
