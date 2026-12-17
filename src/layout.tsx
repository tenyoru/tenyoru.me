import { html } from "hono/html";
import { jsxRenderer } from "hono/jsx-renderer";
import { CODE_BLOCKS } from "./code_blocks/mod.ts";
import type { Feature } from "./feature.ts";
import { HEADING_LINKS } from "./heading_links/mod.ts";
import { PAGE } from "./page/mod.ts";
import { SELECTION } from "./selection/mod.ts";
import { THEME_CSS } from "./theme.ts";

declare module "hono" {
  interface ContextRenderer {
    (
      content: string | Promise<string>,
      props: { title: string },
    ): Response | Promise<Response>;
  }
}

const FEATURES: Feature[] = [PAGE, SELECTION, CODE_BLOCKS, HEADING_LINKS];

// Include only used features to keep pages within the first 14 KB sent by the server.
export const layout = jsxRenderer(async ({ children, title }) => {
  const body = await html`${children}`;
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
        <style
          dangerouslySetInnerHTML={{
            __html: THEME_CSS + features.map(({ css }) => css).join(""),
          }}
        />
        {features.map(({ script }) => (
          <script dangerouslySetInnerHTML={{ __html: script }} />
        ))}
      </head>
      <body>
        <div class="page" dangerouslySetInnerHTML={{ __html: body }} />
      </body>
    </html>
  );
}, { docType: true });
