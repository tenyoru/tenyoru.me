import { SITE } from "../site.ts";
import type { Post } from "./posts.ts";

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

// RSS 2.0, at the addresses the old site's feeds had.
export function feed(path: string, posts: Post[]): string {
  const items = posts.map(({ slug, title, date, description }) => {
    const link = `${SITE}/blog/${slug}/`;
    return `
    <item>
      <title>${escape(title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(date).toUTCString()}</pubDate>${
      description
        ? `
      <description>${escape(description)}</description>`
        : ""
    }
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Tenyoru</title>
    <link>${SITE}/</link>
    <atom:link href="${SITE}${path}" rel="self" type="application/rss+xml" />
    <description>Latest posts from Tenyoru</description>
    <language>en</language>${items.join("")}
  </channel>
</rss>
`;
}
