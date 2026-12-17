import { selection } from "./selection.client.ts";
import { type Feature, inline } from "../feature.ts";

export const SELECTION: Feature = {
  css: `
:root.custom-selection ::selection { background: transparent; color: currentcolor; }
.selection {
  position: absolute; inset: 0; z-index: 1; pointer-events: none; mix-blend-mode: lighten;
}
.selection > div { position: absolute; background: var(--accent); }
`,
  script: inline(selection),
};
