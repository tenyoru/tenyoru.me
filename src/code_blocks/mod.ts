import { type Feature, inline } from "../feature.ts";
import { clipboardButton } from "./clipboard_button.client.ts";
import { confineSelection } from "./confine_selection.client.ts";
import { copyButton } from "./copy_button.client.ts";
import { lineMenu } from "./line_menu.client.ts";
import { lineSelection } from "./line_selection.client.ts";
import { lineText } from "./line_text.client.ts";
import { scrollbar } from "./scrollbar.client.ts";

// Without JavaScript, line numbers are still links and :target marks the line.
export const CODE_BLOCKS: Feature = {
  css: `
.code { position: relative; }
pre.shiki {
  margin: 0; padding: 0.75em; line-height: 1.2; tab-size: 4;
  border: 1px solid var(--muted); scrollbar-width: thin;
  scrollbar-color: var(--muted) transparent;
}
pre.shiki.custom-scroll { scrollbar-width: none; }
pre.shiki code { display: block; width: max-content; min-width: 100%; }
pre.shiki .line { display: inline-block; width: 100%; }
.ln {
  display: inline-block; width: calc(var(--ln-digits, 1) * 1ch); margin-right: 1.25ch;
  text-align: right; color: var(--muted); background: none; text-shadow: none;
  user-select: none;
}
.ln:hover { color: var(--text); }
.line:target, .line.is-selected { background: color-mix(in oklab, var(--accent) 25%, transparent); }
/* Delay fading in so a passing pointer does not flash the controls. */
.code { --appear: opacity 0.5s ease-in-out 0.15s; }
/* Safari needs the prefixed user-select. */
.selecting-code .page { -webkit-user-select: none; user-select: none; }
.selecting-code pre.selecting { -webkit-user-select: text; user-select: text; }
.code button {
  font: 0.75em/1 ui-monospace, monospace; color: var(--muted); background: none; border: 0;
  padding: 0.25em; cursor: pointer;
}
.code button:hover, .code button:focus-visible { color: var(--text); }
.code > .copy {
  -webkit-user-select: none; user-select: none;
  position: absolute; top: calc(1px + 0.25em); right: calc(1px + 0.5em); padding: 0;
  font-size: 0.6em; line-height: 1; opacity: 0; transition: opacity 0.3s;
}
/* :focus-within also matches a clicked block, keeping the button visible afterward. */
.code:hover > .copy, .code:has(:focus-visible) > .copy {
  opacity: 1; transition: var(--appear);
}
@media (hover: none) { .code > .copy { opacity: 1; } }
.line-tip {
  position: absolute; z-index: 2; display: flex; flex-direction: column;
  font: 0.7em/1 ui-monospace, monospace; background: var(--bg); border: 1px solid var(--muted);
  animation: line-tip 0.12s ease-out;
}
.line-tip button { padding: 0.4em 0.6em; font: inherit; text-align: left; color: var(--text); }
.line-tip button:hover, .line-tip button:focus-visible {
  background: var(--accent); outline: none;
}
.code > .scroll {
  position: absolute; left: calc(1px + 0.2em); right: calc(1px + 0.2em);
  bottom: -0.25em; height: calc(1em + 1px); touch-action: none; opacity: 0;
  transition: opacity 0.3s;
}
.code:hover > .scroll, .code:has(:focus-visible) > .scroll, .code > .scroll.dragging {
  opacity: 1; transition: var(--appear);
}
.code > .scroll > div {
  --thumb: var(--muted);
  position: absolute; top: 0; bottom: 0;
  background: linear-gradient(var(--thumb) 0 0) 0 calc(100% - 0.45em - 1px) / 100% 0.1em no-repeat;
  transition: background-size 0.15s;
}
.code > .scroll:hover > div, .code > .scroll.dragging > div {
  --thumb: var(--code-punctuation); background-size: 100% 0.2em;
}
@keyframes line-tip { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .line-tip { animation: none; } }
`,
  script: [
    inline(copyButton, clipboardButton, lineText),
    inline(scrollbar),
    inline(confineSelection),
    inline(lineSelection, lineMenu, clipboardButton, lineText),
  ].join("\n"),
  marker: 'class="code"',
};
