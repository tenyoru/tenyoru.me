import { toSSG } from "@hono/deno";
import { app } from "./app.tsx";

await Deno.remove("dist", { recursive: true }).catch((err) => {
  if (!(err instanceof Deno.errors.NotFound)) throw err;
});
const result = await toSSG(app, { dir: "dist" });
if (!result.success) throw result.error;
console.log(`dist/: ${result.files.length} files`);
