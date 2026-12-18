// Poll because deno --watch waits for open connections, so a stream blocks restarts.
import { serveStatic } from "@hono/deno";
import { app } from "./app.tsx";
import { reload } from "./reload.client.ts";
import { inline } from "./feature.ts";

const BOOT = crypto.randomUUID();

const RELOAD = `<script>${inline(reload, BOOT)}</script>`;

app.use(serveStatic({ root: "static" }));

export default {
  async fetch(req: Request): Promise<Response> {
    if (new URL(req.url).pathname === "/__reload") {
      return new Response(BOOT, { headers: { "cache-control": "no-store" } });
    }
    const res = await app.fetch(req);
    if (!res.headers.get("content-type")?.startsWith("text/html")) return res;
    const headers = new Headers(res.headers);
    headers.delete("content-length");
    const html = (await res.text()).replace("</body>", `${RELOAD}</body>`);
    return new Response(html, { status: res.status, headers });
  },
} satisfies Deno.ServeDefaultExport;
