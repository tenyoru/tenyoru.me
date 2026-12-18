import { assertEquals } from "@std/assert";
import { markdownToHtml } from "./mod.ts";

const heading = (level: number, id: string, inner: string) =>
  `<h${level} id="${id}">${inner}<a href="#${id}" class="heading-link" aria-label="Link to this section" data-copied="link copied"></a></h${level}>\n`;

Deno.test("a heading gets an id made from its text, and a link after it unless it is the title", async () => {
  assertEquals(await markdownToHtml("# Title"), '<h1 id="title">Title</h1>\n');
  assertEquals(
    await markdownToHtml("### It's `code` & more!"),
    heading(3, "it-s-code-more", "It’s <code>code</code> &amp; more!"),
  );
  assertEquals(
    await markdownToHtml("## Привет, мир"),
    heading(2, "привет-мир", "Привет, мир"),
  );
});

Deno.test("a trailing {#id} sets a heading's id, and only a heading's", async () => {
  assertEquals(
    await markdownToHtml("## Custom {#custom-id}\n\n## `code` {#c2}"),
    heading(2, "custom-id", "Custom") + heading(2, "c2", "<code>code</code>"),
  );
  assertEquals(
    await markdownToHtml("Prose {#not-an-id} and {onclick=x}"),
    "<p>Prose {#not-an-id} and {onclick=x}</p>\n",
  );
});

Deno.test("heading ids are unique on a page, and a named id is never taken by a slug", async () => {
  assertEquals(
    await markdownToHtml(
      "## Setup\n\n## Setup\n\n## Notes\n\n## Other {#notes}",
    ),
    heading(2, "setup", "Setup") + heading(2, "setup-1", "Setup") +
      heading(2, "notes-1", "Notes") + heading(2, "notes", "Other"),
  );
});

Deno.test("a heading that holds a link keeps it beside its own", async () => {
  assertEquals(
    await markdownToHtml("## See [docs](/docs)"),
    heading(2, "see-docs", 'See <a href="/docs">docs</a>'),
  );
});
