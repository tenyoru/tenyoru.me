import { html } from "hono/html";
import { jsxRenderer } from "hono/jsx-renderer";
import { BLOG } from "./blog/mod.tsx";
import { CODE_BLOCKS } from "./code_blocks/mod.ts";
import type { Feature } from "./feature.ts";
import { COPY_LINK } from "./copy_link/mod.ts";
import { HEADING_LINKS } from "./heading_links/mod.ts";
import { HOME } from "./home/mod.tsx";
import { NAVIGATION } from "./navigation/mod.ts";
import { PAGE } from "./page/mod.ts";
import { SELECTION } from "./selection/mod.ts";
import { SIDE, Side } from "./side/mod.tsx";
import { THEME_CSS } from "./theme.ts";

declare module "hono" {
  interface ContextRenderer {
    (
      content: string | Promise<string>,
      props: { title: string; description?: string; side?: string },
    ): Response | Promise<Response>;
  }
}

// NAVIGATION comes last: it announces the content to the scripts before it.
const FEATURES: Feature[] = [
  PAGE,
  SELECTION,
  CODE_BLOCKS,
  HEADING_LINKS,
  COPY_LINK,
  HOME,
  BLOG,
  SIDE,
  NAVIGATION,
];

// Include only used features to keep pages within the first 14 KB sent by the server.
export const layout = jsxRenderer(
  async ({ children, title, description, side }) => {
    const body = await html`<div class="page">${children}</div>${
      side ? <Side src={side} /> : ""
    }`;
    const features = FEATURES.filter(({ marker }) =>
      !marker || body.includes(marker)
    );

    return (
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="color-scheme" content="dark" />
          <title>{title}</title>
          <link rel="icon" href="/favicon.ico" sizes="32x32" />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link
            rel="alternate"
            type="application/rss+xml"
            title="Tenyoru"
            href="/index.xml"
          />
          {description && <meta name="description" content={description} />}
          <style
            id="page-css"
            dangerouslySetInnerHTML={{
              __html: THEME_CSS + features.map(({ css }) => css).join(""),
            }}
          />
          {features.flatMap(({ script }) => script ?? []).map((script) => (
            <script dangerouslySetInnerHTML={{ __html: script }} />
          ))}
        </head>
        <body dangerouslySetInnerHTML={{ __html: body }} />
      </html>
    );
  },
  { docType: true },
);
