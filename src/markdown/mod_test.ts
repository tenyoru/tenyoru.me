import { assertEquals, assertStringIncludes } from "@std/assert";
import { markdownToHtml } from "./mod.ts";

Deno.test("renders CommonMark", async () => {
  assertEquals(
    await markdownToHtml("Some *em*, **strong** and `code`."),
    "<p>Some <em>em</em>, <strong>strong</strong> and <code>code</code>.</p>\n",
  );
});

Deno.test("renders the enabled extensions", async () => {
  const html = await markdownToHtml(
    "| a | b |\n|---|---|\n| 1 | 2 |\n\n- [x] done\n\n~~gone~~ note[^1]\n\n[^1]: The note.\n",
  );
  assertStringIncludes(html, "<table>");
  assertStringIncludes(html, 'checked="" disabled="" type="checkbox"');
  assertStringIncludes(html, "<s>gone</s>");
  assertStringIncludes(html, '<a href="#fn1" id="fnref1">1</a>');
  assertStringIncludes(html, '<li id="fn1" class="footnote-item"><p>The note.');
});

Deno.test("only links to other sites and mail addresses open in a new tab", async () => {
  for (
    const href of [
      "https://hono.dev/",
      "http://example.com",
      "//example.com/a",
      "mailto:a@example.com",
    ]
  ) {
    assertEquals(
      await markdownToHtml(`[x](${href})`),
      `<p><a href="${href}" target="_blank" rel="noopener">x</a></p>\n`,
    );
  }
  for (
    const href of [
      "/",
      "post",
      "#code",
      "https://tenyoru.me/post",
    ]
  ) {
    assertEquals(
      await markdownToHtml(`[x](${href})`),
      `<p><a href="${href}">x</a></p>\n`,
    );
  }
});

Deno.test("applies smart punctuation", async () => {
  assertEquals(
    await markdownToHtml(`"Hi" -- it's...`),
    "<p>“Hi” – it’s…</p>\n",
  );
});

Deno.test("keeps non-ASCII text intact", async () => {
  assertEquals(
    await markdownToHtml("Привет, *мир* — café"),
    "<p>Привет, <em>мир</em> — café</p>\n",
  );
});
