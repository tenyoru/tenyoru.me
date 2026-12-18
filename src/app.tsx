import { type Context, Hono } from "hono";
import { disableSSG, isSSGContext, ssgParams } from "hono/ssg";
import { feed } from "./blog/feed.ts";
import { HomeLink, PostPage } from "./blog/mod.tsx";
import { POSTS } from "./blog/posts.ts";
import { readContent } from "./content.ts";
import { Home } from "./home/mod.tsx";
import { layout } from "./layout.tsx";

export const app = new Hono();
app.use(layout);

const published = POSTS.filter(({ draft }) => !draft);

app.get("/", async (c) => {
  const { meta, html } = await readContent("home");
  // The dev server shows drafts; the build leaves them out.
  const posts = isSSGContext(c) ? published : POSTS;
  return c.render(
    <Home html={await html()} posts={posts} />,
    { title: "tenyoru.me", description: meta.description, side: meta.side },
  );
});

// The old site's two feed addresses, so its subscribers keep theirs.
for (const path of ["/index.xml", "/blog/index.xml"]) {
  app.get(path, (c) => {
    const posts = isSSGContext(c) ? published : POSTS;
    return c.body(feed(path, posts), 200, {
      "content-type": "application/xml",
    });
  });
}

app.get(
  "/blog/:slug/",
  ssgParams(() => published.map(({ slug }) => ({ slug }))),
  async (c) => {
    const post = POSTS.find(({ slug }) => slug === c.req.param("slug"));
    if (!post) return c.notFound();
    return c.render(
      <PostPage post={post} html={await post.html()} />,
      {
        title: `${post.title} — tenyoru.me`,
        description: post.description,
        side: post.side,
      },
    );
  },
);

const notFound = (c: Context) =>
  c.render(
    <main>
      <p class="post-top">
        <HomeLink />
      </p>
      <h1>Page not found</h1>
    </main>,
    { title: "Page not found — tenyoru.me" },
  );
// Built as dist/404.html, which Cloudflare serves for an address it has no file for.
app.get("/404", notFound);
app.notFound((c) => {
  c.status(404);
  return notFound(c);
});

// disableSSG keeps this page out of dist/.
app.get("/styleguide", disableSSG(), async (c) => {
  const { html } = await readContent("styleguide");
  return c.render(
    <main>
      <h1>Style guide</h1>
      <div dangerouslySetInnerHTML={{ __html: await html() }} />
    </main>,
    { title: "Style guide" },
  );
});
