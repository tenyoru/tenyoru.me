/// <reference lib="dom" />

// An animation module's default export gets the panel to draw in and a signal that tells it to
// stop. The module and everything it imports load only once the panel is on screen.
export function sideLoader() {
  type Scene = (panel: HTMLElement, signal: AbortSignal) => unknown;
  let shown: HTMLElement | null = null;
  let controller = new AbortController();

  function fadeIn(element: Element) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.animate([{ opacity: 0 }, {}], {
      duration: 350,
      easing: "ease-out",
    });
  }

  function showImage(image: HTMLImageElement) {
    if (image.complete) return;
    image.style.opacity = "0";
    image.addEventListener("load", () => {
      image.style.opacity = "";
      fadeIn(image);
    }, { once: true });
  }

  function startWhenSeen(panel: HTMLElement, signal: AbortSignal) {
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || !entry.intersectionRect.width) return;
      observer.disconnect();
      const module = await import(
        new URL(panel.dataset.src!, location.href).href
      );
      if (signal.aborted) return;
      await (module.default as Scene)(panel, signal);
      fadeIn(panel);
    });
    observer.observe(panel);
    signal.addEventListener("abort", () => observer.disconnect());
  }

  addEventListener("contentready", () => {
    const panel = document.querySelector<HTMLElement>(".side");
    if (panel === shown) return;
    controller.abort();
    controller = new AbortController();
    shown = panel;
    const image = panel?.querySelector("img");
    if (image) showImage(image);
    else if (panel) startWhenSeen(panel, controller.signal);
  });
}
