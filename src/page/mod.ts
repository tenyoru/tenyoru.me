import { type Feature, inline } from "../feature.ts";
import { box } from "./box.client.ts";
import { zoom } from "./zoom.client.ts";

// The page is laid out at one fixed width, then scaled to fill the reader's box, so line breaks
// never move. Browser zoom is cancelled out on purpose: the box's handle sets the size.
const PAGE_WIDTH = 740;

// Lay out one CSS px at eight screen px to keep glyph widths stable across zoom levels.
const PAGE_ZOOM = 8;

export const PAGE: Feature = {
  css: `
:root { --box: 50vw; }
.page {
  position: absolute; top: 0; left: 0; box-sizing: border-box; width: ${PAGE_WIDTH}px;
  padding-inline: 1em; transform-origin: 0 0; zoom: var(--unzoom, 1); scale: var(--scale, 1);
}
.box-handle {
  --w: 0.8vw; --line-w: round(max(var(--px, 1px), 0.05vw), var(--px, 1px));
  position: fixed; top: 0; bottom: 0; left: min(var(--box) - var(--w) / 2, 100% - var(--w));
  width: var(--w); cursor: col-resize; touch-action: none; user-select: none;
}
.box-handle::after {
  content: ""; position: absolute; top: 0; bottom: 0; left: 50%; width: var(--line-w);
  translate: -50%; background: var(--muted);
}
.box-handle:hover::after, .box-handle:focus-visible::after { background: var(--accent); }
.box-handle:focus-visible { outline: none; }
.box-tip {
  position: absolute; left: calc(100% + 1em); top: clamp(4em, var(--tip-y, 50%), 100% - 4em);
  translate: 0 -50%; display: grid; gap: 0.6em; padding: 0.7em 0.8em; white-space: nowrap;
  font: round(var(--tip-size, 0.6vw), var(--px, 1px)) / 1 ui-monospace, monospace;
  color: var(--code-punctuation); background: var(--bg); border: var(--line-w) solid var(--muted);
  pointer-events: none; opacity: 0; transition: opacity 0.1s;
}
.box-tip b { font-weight: normal; color: var(--text); }
.box-tip kbd { font: inherit; color: var(--text); }
.tip-left > .box-tip { left: auto; right: calc(100% + 1em); }
.box-handle:focus-visible > .box-tip { opacity: 1; }
@media (hover: hover) {
  .box-handle:hover > .box-tip { opacity: 1; transition: opacity 0.15s 0.3s; }
}
.box-handle.dragging > .box-tip { opacity: 0; transition: none; }
@media (pointer: coarse) and (max-width: 40em) {
  :root { font-size: 16px; }
  .page { position: relative; width: auto; zoom: 1; scale: none; }
  .box-handle { display: none; }
}
`,
  script: [inline(zoom, PAGE_ZOOM), inline(box, PAGE_WIDTH, PAGE_ZOOM)].join(
    "\n",
  ),
};
