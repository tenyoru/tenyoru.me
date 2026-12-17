import { headingLinks } from "./heading_links.client.ts";
import { type Feature, inline } from "../feature.ts";

export const HEADING_LINKS: Feature = {
  css: `
.heading-link {
  padding-inline: 0.3em; color: var(--muted); background: none; text-shadow: none;
  font-weight: normal; opacity: 0; transition: opacity 0.15s, color 0.15s;
}
.heading-link::before { content: "#"; }
:is(h2, h3, h4, h5, h6):hover > .heading-link, .heading-link:focus-visible { opacity: 1; }
.heading-link:hover, .heading-link:focus-visible { color: var(--text); }
@media (hover: none) { .heading-link { opacity: 1; } }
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
  script: inline(headingLinks),
  marker: 'class="heading-link"',
};
