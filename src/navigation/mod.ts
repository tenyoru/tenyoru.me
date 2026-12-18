import { type Feature, inline } from "../feature.ts";
import { entrance } from "./entrance.client.ts";
import { pageSwap } from "./page_swap.client.ts";

// Only the title moves; the rest of the page is replaced at once and fades in by itself.
export const NAVIGATION: Feature = {
  css: `
::view-transition-old(root) { display: none; }
::view-transition-new(root) { animation: none; }
::view-transition-group(post-title) {
  animation-duration: 0.4s; animation-timing-function: cubic-bezier(0.2, 0, 0, 1);
}
::view-transition-old(post-title), ::view-transition-new(post-title) { inline-size: auto; }
`,
  script: inline(pageSwap, entrance),
};
