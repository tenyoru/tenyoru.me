import { raw } from "hono/html";
import { FeedLabel, PostList } from "../blog/mod.tsx";
import type { Post } from "../blog/posts.ts";
import type { Feature } from "../feature.ts";

const BLOG_HEADING = /<h2 id="blog">.*?<\/h2>/s;
const HEADING_LINK = /<a [^>]*class="heading-link"[^>]*><\/a>/g;

// The article list goes under home.md's "## Blog" heading. The labels carry no "#" link.
export function homeSections(markdownHtml: string) {
  const html = markdownHtml.replace(HEADING_LINK, "");
  const heading = html.match(BLOG_HEADING)?.[0] ?? "";
  const [above, below = ""] = heading ? html.split(heading) : [html];
  return { above, heading, below };
}

export const Home = ({ html, posts }: { html: string; posts: Post[] }) => {
  const { above, heading, below } = homeSections(html);
  return (
    <main class="home">
      {raw(above)}
      {posts.length > 0 && (
        <>
          <FeedLabel heading={heading} />
          <PostList posts={posts} />
        </>
      )}
      {raw(below)}
    </main>
  );
};

// Each h2 is a small label in the left column; what follows it fills the right one.
export const HOME: Feature = {
  css: `
.home {
  display: grid; grid-template-columns: 4.4em minmax(0, 1fr); align-items: baseline;
  row-gap: 0.5em; margin-top: 1.2em;
}
.home > * { grid-column: 2; margin-block: 0; }
.home > :is(h2, .post-label) { grid-column: 1; }
.home > :is(h2, .post-label):not(:first-child),
.home > :is(h2, .post-label):not(:first-child) + * {
  margin-top: calc(0.9rem - var(--lift, 0px));
}
.home h2 {
  margin: 0; font: 0.75em/1 ui-monospace, monospace; text-transform: lowercase;
  color: var(--code-punctuation);
}
#contact + ul { display: flex; flex-wrap: wrap; gap: 0 1.2em; padding: 0; }
#contact + ul > li::before { content: none; }
/* Firefox sizes the item without the link's padding, and would wrap its last letter. */
#contact + ul a {
  margin-inline: -0.2em; padding-inline: 0.2em; white-space: nowrap; background: none;
  text-shadow: none;
}
#contact + ul a:is(:hover, :focus-visible) { color: var(--bg); background: var(--text); }
@media (pointer: coarse) and (max-width: 40em) {
  .home { grid-template-columns: minmax(0, 1fr); }
  .home > * { grid-column: 1; }
  .home > :is(h2, .post-label):not(:first-child) + * { margin-top: 0; }
}
`,
  marker: 'class="home"',
};
