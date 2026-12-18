import { type Feature, inline } from "../feature.ts";
import { sideLoader } from "./side_loader.client.ts";

// `src` is an image, or a .js module for an animation; see side_loader.client.ts.
export const Side = ({ src }: { src: string }) => (
  <aside class="side" data-src={src}>
    {src.endsWith(".js") ? null : (
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        fetchpriority="low"
      />
    )}
  </aside>
);

export const SIDE: Feature = {
  css: `
.side { position: fixed; inset: 0 0 0 var(--box); overflow: hidden; }
.side > :is(img, canvas) { display: block; width: 100%; height: 100%; object-fit: cover; }
@media (pointer: coarse) and (max-width: 40em) {
  .side { position: relative; inset: auto; height: 70vh; }
}
`,
  script: inline(sideLoader),
  marker: 'class="side"',
};
