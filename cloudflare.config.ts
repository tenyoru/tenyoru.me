// The Worker that serves dist/ on Cloudflare; `cf deploy dist` reads it.
export default {
  worker: {
    name: "tenyoru-me",
    compatibilityDate: "2026-12-01",
    assets: { notFoundHandling: "404-page" },
  },
};
