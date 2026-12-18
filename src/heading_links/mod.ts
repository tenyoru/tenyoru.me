import type { Feature } from "../feature.ts";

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
`,
  marker: 'class="heading-link"',
};
