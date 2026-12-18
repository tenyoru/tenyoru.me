import { toSSG } from "@hono/deno";
import { app } from "./app.tsx";

const STATIC = "static";

await Deno.remove("dist", { recursive: true }).catch((err) => {
  if (!(err instanceof Deno.errors.NotFound)) throw err;
});
const result = await toSSG(app, { dir: "dist" });
if (!result.success) throw result.error;

async function copyDirectory(from: string, to: string) {
  await Deno.mkdir(to, { recursive: true });
  for await (const { name, isDirectory } of Deno.readDir(from)) {
    const [source, target] = [`${from}/${name}`, `${to}/${name}`];
    if (isDirectory) await copyDirectory(source, target);
    else await Deno.copyFile(source, target);
  }
}
await copyDirectory(STATIC, "dist").catch((err) => {
  if (!(err instanceof Deno.errors.NotFound)) throw err;
});
console.log(`dist/: ${result.files.length} files`);
