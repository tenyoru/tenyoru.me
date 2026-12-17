import { Hono } from "hono";
import { disableSSG } from "hono/ssg";
import { layout } from "./layout.tsx";
import { markdownToHtml } from "./markdown/mod.ts";

export const app = new Hono();
app.use(layout);

const renderContent = async (name: string) =>
  await markdownToHtml(
    await Deno.readTextFile(new URL(`../content/${name}.md`, import.meta.url)),
  );

app.get("/", async (c) => {
  const html = await renderContent("home");
  return c.render(
    <main dangerouslySetInnerHTML={{ __html: html }} />,
    { title: "tenyoru.me" },
  );
});

// disableSSG keeps this page out of dist/.
app.get("/styleguide", disableSSG(), async (c) => {
  const html = await renderContent("styleguide");
  return c.render(
    <main>
      <h1>Style guide</h1>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </main>,
    { title: "Style guide" },
  );
});
