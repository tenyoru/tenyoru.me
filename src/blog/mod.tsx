import { raw } from "hono/html";
import { type Feature, inline } from "../feature.ts";
import { listWheel } from "./list_wheel.client.ts";
import type { Post } from "./posts.ts";

const PostDate = ({ date }: { date: string }) => (
  <time class="post-date" datetime={date}>{date}</time>
);

// The section's label and the feed icon are one link; a click copies the feed's address.
export const FeedLabel = ({ heading }: { heading: string }) => (
  <a
    class="post-label"
    href="/index.xml"
    title="Copy the RSS feed's address"
    data-copied="copied"
  >
    {raw(heading)}
    <svg viewBox="0 0 10 10" aria-hidden="true">
      <circle cx="1.4" cy="8.6" r="1.4" />
      <path d="M0 4.6a5.4 5.4 0 0 1 5.4 5.4M0 .9a9.1 9.1 0 0 1 9.1 9.1" />
    </svg>
  </a>
);

export const PostList = ({ posts }: { posts: Post[] }) => (
  <>
    <ul class="post-list">
      {posts.map(({ slug, title, date }) => (
        <li>
          <PostDate date={date} />
          <span>
            <a href={`/blog/${slug}/`}>{title}</a>
          </span>
        </li>
      ))}
    </ul>
  </>
);

export const HomeLink = () => (
  <a href="/">
    <svg class="post-arrow" viewBox="0 0 16 10" aria-hidden="true">
      <path d="M16 5H1M5 1 1 5l4 4" />
    </svg>
    Home
  </a>
);

export const PostPage = ({ post, html }: { post: Post; html: string }) => (
  <main>
    <p class="post-top">
      <HomeLink />
      <PostDate date={post.date} />
    </p>
    <h1 class="post-title">{post.title}</h1>
    {raw(html)}
  </main>
);

export const BLOG: Feature = {
  // The list shows eight and a half rows: the cut one tells that the wheel brings more.
  css: `
/* A row is taller than a line of text: the lift keeps the label in step with the other sections. */
.post-label, .post-list { --row: 1.4em; --lift: calc((var(--row) - 1lh) / 2); }
.post-list {
  position: relative; max-height: calc(var(--row) * 8.5); margin-inline: -0.4em;
  padding: 0; overflow-y: auto; scrollbar-width: none;
}
ul.post-list > li::before { content: none; }
.post-list > li {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 1.2em;
  padding-inline: 0.4em; line-height: var(--row);
}
.post-list > li > span { grid-area: 1 / 1; justify-self: start; }
.post-list > li > .post-date { grid-area: 1 / 2; }
/* The highlight is apart from the title, or it would fly along when the article opens. */
.post-list > li::after {
  content: ""; grid-area: 1 / 1; order: -1; align-self: stretch; margin-inline: -0.4em;
}
.post-top { display: flex; align-items: baseline; justify-content: space-between; }
.post-top a { margin-inline: -0.2em; padding-inline: 0.2em; font-size: 0.8em; }
.post-arrow {
  height: 0.65cap; margin: 0 0.3em 0.175cap 0; overflow: visible;
  fill: none; stroke: currentColor; stroke-width: 1.5;
}
.post-top a:is(:hover, :focus-visible) { color: var(--bg); background: var(--text); }
.post-date {
  font: 0.75em/1 ui-monospace, monospace; color: var(--code-punctuation);
}
.post-label {
  display: flex; align-items: baseline; gap: 0.25em; justify-self: start;
  margin-inline: -0.3em; padding: 0.2em 0.3em; color: var(--code-punctuation);
}
.post-label > svg { width: 0.5em; height: 0.5em; overflow: visible; fill: currentColor; }
.post-label path { fill: none; stroke: currentColor; stroke-width: 1.7; }
.post-top a, .post-label, .post-list a { background: none; text-shadow: none; }
.post-label:is(:hover, :focus-visible) { color: var(--bg); background: var(--text); }
.post-label:is(:hover, :focus-visible) h2 { color: inherit; }
.post-list a::after { content: ""; position: absolute; inset: 0; }
.post-list a:focus-visible { outline: none; }
.post-list > li:is(:hover, :has(:focus-visible)) > span { color: var(--bg); }
.post-list > li:is(:hover, :has(:focus-visible))::after { background: var(--text); }
@media (pointer: coarse) and (max-width: 40em) { .post-list { max-height: none; } }
`,
  script: inline(listWheel),
  marker: 'class="post-',
};
