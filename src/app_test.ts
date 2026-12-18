import { assert, assertEquals, assertStringIncludes } from "@std/assert";
import { disableSSG, toSSG } from "hono/ssg";
import { app } from "./app.tsx";
import { POSTS } from "./blog/posts.ts";
import { CODE_BLOCKS } from "./code_blocks/mod.ts";
import { readContent } from "./content.ts";
import { COPY_LINK } from "./copy_link/mod.ts";
import { HEADING_LINKS } from "./heading_links/mod.ts";
import { homeSections } from "./home/mod.tsx";

// A page with no code block or heading, so the asset tests don't depend on what home.md holds.
app.get(
  "/__plain",
  disableSSG(),
  (c) => c.render("plain", { title: "Plain" }),
);

Deno.test("the home page renders home.md", async () => {
  const { meta, html } = await readContent("home");
  const { above, heading, below } = homeSections(await html());
  const res = await app.request("/");
  assertEquals(res.status, 200);
  const page = await res.text();
  assert(meta.side, "home.md sets no side");
  assertStringIncludes(page, `<aside class="side" data-src="${meta.side}">`);
  assert(heading, "home.md has no Blog heading");
  assertStringIncludes(page, `<main class="home">${above}`);
  assertStringIncludes(page, `${below}</main>`);
});

Deno.test("the live feed lists every post at both of its addresses", async () => {
  for (const path of ["/index.xml", "/blog/index.xml"]) {
    const res = await app.request(path);
    assertEquals(res.status, 200);
    const xml = await res.text();
    for (const { slug } of POSTS) {
      assertStringIncludes(
        xml,
        `<link>https://tenyoru.me/blog/${slug}/</link>`,
      );
    }
  }
});

Deno.test("the live home page lists every post, and each opens", async () => {
  const home = await (await app.request("/")).text();
  assert(POSTS.length > 0);
  for (const { slug } of POSTS) {
    assertStringIncludes(home, `<a href="/blog/${slug}/">`);
    const res = await app.request(`/blog/${slug}/`);
    assertEquals(res.status, 200);
    assertStringIncludes(await res.text(), '<h1 class="post-title">');
  }
  assertEquals((await app.request("/blog/missing/")).status, 404);
});

Deno.test("the style guide renders its Markdown in the live app", async () => {
  const res = await app.request("/styleguide");
  assertEquals(res.status, 200);
  const html = await res.text();
  assertStringIncludes(
    html,
    '<h2 id="code">Code<a href="#code" class="heading-link"',
  );
  assertStringIncludes(html, '<pre class="shiki site"');
  assertStringIncludes(html, "<kbd>Ctrl</kbd>");
});

Deno.test("an unknown address gets the not-found page with status 404", async () => {
  const res = await app.request("/nowhere");
  assertEquals(res.status, 404);
  assertStringIncludes(await res.text(), "<h1>Page not found</h1>");
});

Deno.test("Cloudflare builds with the Deno version of the pinned shell", async () => {
  const script = await Deno.readTextFile(
    new URL("../cloudflare-build.sh", import.meta.url),
  );
  assertStringIncludes(script, `DENO_VERSION=${Deno.version.deno}\n`);
});

Deno.test("the build writes only static HTML: no style guide, parser, or loaded script", async () => {
  // An in-memory file system: toSSG reports every path and content it would write.
  const written = new Map<string, string>();
  const fs = {
    writeFile: (path: string, data: string | Uint8Array) => {
      written.set(
        path,
        typeof data === "string" ? data : new TextDecoder().decode(data),
      );
      return Promise.resolve();
    },
    mkdir: () => Promise.resolve(),
  };
  const result = await toSSG(app, fs, { dir: "dist" });
  assert(result.success, String(result.error));
  const published = POSTS.filter(({ draft }) => !draft);
  assertEquals(
    [...written.keys()].sort(),
    [
      "dist/index.html",
      "dist/404.html",
      "dist/index.xml",
      "dist/blog/index.xml",
      ...published.map(({ slug }) => `dist/blog/${slug}/index.html`),
    ].sort(),
  );
  for (const { slug, draft } of POSTS) {
    const listed = written.get("dist/index.html")!.includes(`/blog/${slug}/`);
    assertEquals(listed, !draft, slug);
  }
  for (const html of written.values()) {
    assert(!/<script[^>]*\ssrc=/.test(html), "a page loads an external script");
    assert(
      !/markdown-it|\.wasm/.test(html),
      "a page references the Markdown parser",
    );
  }
});

for (
  const [path, expected] of [["/__plain", false], [
    "/styleguide",
    true,
  ]] as const
) {
  for (
    const [feature, asset] of [
      ["code-block CSS", CODE_BLOCKS.css],
      ["code-block script", CODE_BLOCKS.script],
      ["heading-link CSS", HEADING_LINKS.css],
      ["copy-link CSS", COPY_LINK.css],
      ["copy-link script", COPY_LINK.script],
    ]
  ) {
    Deno.test(`${path} includes ${feature} only when used`, async () => {
      const res = await app.request(path);
      assertEquals(res.status, 200);
      const html = await res.text();
      assert(asset);
      assertEquals(html.includes(asset), expected);
    });
  }
}
