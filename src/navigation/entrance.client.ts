/// <reference lib="dom" />

// Fades the visible blocks in from top to bottom.
export function entrance(main: Element, moving: Element | null) {
  const blocks =
    ":is(h1, h2, h3, h4, h5, h6, p, li, dl, blockquote, table, details, hr, .code)";
  const visible = [...main.querySelectorAll(blocks)]
    .filter((block) =>
      !block.parentElement?.closest(blocks) && !block.contains(moving)
    )
    .map((block) => ({ block, rect: block.getBoundingClientRect() }))
    .filter(({ rect }) => rect.bottom > 0 && rect.top < innerHeight);
  const first = Math.max(0, visible[0]?.rect.top ?? 0);
  for (const { block, rect } of visible) {
    block.animate([{ opacity: 0 }, {}], {
      duration: 350,
      delay: (Math.max(0, rect.top) - first) / innerHeight * 500,
      easing: "ease-out",
      fill: "backwards",
    });
  }
}
