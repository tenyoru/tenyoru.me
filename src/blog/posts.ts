import { contentNames, type Meta, readContent } from "../content.ts";

export type Post = {
  slug: string;
  title: string;
  date: string;
  draft: boolean;
  description?: string;
  side?: string;
  html: () => Promise<string>;
};

export function postFrom(slug: string, meta: Meta, html: Post["html"]): Post {
  const { title, date } = meta;
  if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) {
    throw new Error(
      `content/blog/${slug}.md needs a title and a YYYY-MM-DD date`,
    );
  }
  const { description, side } = meta;
  const draft = meta.draft === "true";
  return { slug, title, date: date!, draft, description, side, html };
}

async function readPosts(): Promise<Post[]> {
  const posts = await Promise.all(
    (await contentNames("blog")).map(async (slug) => {
      const { meta, html } = await readContent(`blog/${slug}`);
      return postFrom(slug, meta, html);
    }),
  );
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export const POSTS = await readPosts();
