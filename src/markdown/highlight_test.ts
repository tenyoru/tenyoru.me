import {
  assert,
  assertEquals,
  assertMatch,
  assertStringIncludes,
} from "@std/assert";
import { markdownToHtml } from "./mod.ts";

const span = (color: string, text: string) =>
  new RegExp(`<span style="color:var\\(--code-${color}\\)">\\s*${text}</span>`);

Deno.test("colors definitions, strings, constants and comments, not keywords or calls", async () => {
  const html = await markdownToHtml(
    '```ts\nfunction load() { return fetch("x", 1); } // why\n```\n',
  );
  assertMatch(html, span("definition", "load"));
  assertMatch(html, span("string", '"x"'));
  assertMatch(html, span("constant", "1"));
  assertMatch(html, span("comment", "// why"));
  assert(!/--code-[a-z]+\)">\s*(function|return|fetch)/.test(html));
});

Deno.test("a numbered block gets line ids and number links", async () => {
  const html = await markdownToHtml("```rust\nfn a() {}\nfn b() {}\n```\n");
  assertStringIncludes(html, '<div class="code"><pre class="shiki site"');
  assertStringIncludes(html, 'data-lines="code-1"');
  assertStringIncludes(
    html,
    '<span class="line" id="code-1-2"><a class="ln" href="#code-1-2" aria-label="Line 2">2</a>',
  );
});

Deno.test("{#name} names a block's line ids; others count blocks from 1", async () => {
  const html = await markdownToHtml(
    "```bash\nls\n```\n\n```ts {#greet}\nx\n```\n\n```py\ny\n```\n",
  );
  assertStringIncludes(html, 'id="greet-1"');
  assertStringIncludes(html, 'id="code-3-1"');
  assertEquals(html.match(/class="ln"/g)?.length, 2);
});

Deno.test("text, shell and data blocks have no line numbers", async () => {
  for (
    const lang of ["", "bash", "console", "json", "yaml", "diff", "no-such"]
  ) {
    const html = await markdownToHtml(`\`\`\`${lang}\na: 1\n\`\`\`\n`);
    assertStringIncludes(html, '<div class="code"><pre class="shiki site"');
    assert(!html.includes('class="ln"'), lang);
  }
});

Deno.test("escaped characters come out escaped once", async () => {
  const html = await markdownToHtml('```ts\nif (a < b && c > "d") {}\n```\n');
  assertStringIncludes(html, "&#x3C;");
  assertStringIncludes(html, "&#x26;&#x26;");
  assertEquals(html.includes("&amp;lt;") || html.includes("&#x26;lt;"), false);
});

Deno.test("prose outside code blocks is untouched", async () => {
  const html = await markdownToHtml(
    "Before\n\n```sh\nls\n```\n\nAfter `inline`\n",
  );
  assertMatch(
    html,
    /^<p>Before<\/p>\n<div class="code"><pre class="shiki site"/,
  );
  assertStringIncludes(html, "<p>After <code>inline</code></p>");
});

Deno.test("a diff's added lines are green and removed lines red", async () => {
  const html = await markdownToHtml("```diff\n- old\n+ new\n```\n");
  assertMatch(
    html,
    /<span style="color:var\(--code-error\)">-[^<]*old<\/span>/,
  );
  assertMatch(
    html,
    /<span style="color:var\(--code-string\)">\+[^<]*new<\/span>/,
  );
});

Deno.test("indented code and fences share a counter that resets per render", async () => {
  const markdown =
    "    indented\n\n```ts\nx\n```\n\n    more\n\n```py\ny\n```\n";
  const html = await markdownToHtml(markdown);
  assertEquals(html.match(/<div class="code">/g)?.length, 4);
  assertStringIncludes(html, 'id="code-2-1"');
  assertStringIncludes(html, 'id="code-4-1"');
  assertEquals(html.match(/class="ln"/g)?.length, 2);
  assertEquals(await markdownToHtml(markdown), html);
});

Deno.test("an unknown language renders plain text and counts as a block", async () => {
  const html = await markdownToHtml(
    "```no-such-language\nhello\n```\n\n```ts\nx\n```\n",
  );
  assertStringIncludes(
    html,
    '<code><span class="line"><span>hello</span></span></code>',
  );
  assertStringIncludes(html, 'id="code-2-1"');
  assertEquals(html.match(/class="ln"/g)?.length, 1);
});

Deno.test("fenced and indented code preserve special characters and literal entities", async () => {
  const html = await markdownToHtml(
    '```\n< > & " &lt;\n```\n\n    < > & " &lt;\n',
  );
  const line =
    '<span class="line"><span>&#x3C; > &#x26; " &#x26;lt;</span></span>';
  assertEquals(html.split(line).length - 1, 2);
});
