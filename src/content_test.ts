import { assertEquals, assertThrows } from "@std/assert";
import { postFrom } from "./blog/posts.ts";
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

Deno.test("a post without a title or a valid date is an error", () => {
  const html = () => Promise.resolve("");
  assertThrows(() => postFrom("x", { date: "2026-01-02" }, html));
  assertThrows(() => postFrom("x", { title: "X", date: "Jan 2" }, html));
  assertEquals(
    postFrom("x", { title: "X", date: "2026-01-02" }, html).draft,
    false,
  );
});
