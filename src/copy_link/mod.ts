import { copyLinks } from "./copy_link.client.ts";
import { type Feature, inline } from "../feature.ts";

export const COPY_LINK: Feature = {
  css: `
.copied-note {
  position: absolute; z-index: 2; pointer-events: none; white-space: nowrap;
  padding: 0.4em 0.6em; font: 0.7rem/1 ui-monospace, monospace; background: var(--bg);
  border: 1px solid var(--muted); translate: -50% -160%; animation: copied-note 1.2s ease forwards;
}
@keyframes copied-note {
  0% { opacity: 0; translate: -50% -100%; }
  15%, 70% { opacity: 1; translate: -50% -160%; }
  100% { opacity: 0; translate: -50% -230%; }
}
@media (prefers-reduced-motion: reduce) { .copied-note { animation: none; } }
`,
  script: inline(copyLinks),
  marker: 'data-copied="',
};
