/// <reference lib="dom" />

export function zoom(pageZoom: number) {
  function trackPixelRatio(changed?: Event) {
    const ratio = devicePixelRatio;
    const style = document.documentElement.style;
    style.setProperty("--px", 1 / ratio + "px");
    style.setProperty("--unzoom", String(pageZoom / ratio));
    style.setProperty("--grain-size", 180 / ratio + "px");
    matchMedia("(resolution: " + ratio + "dppx)").addEventListener(
      "change",
      trackPixelRatio,
      { once: true },
    );
    // Moving to another screen changes the ratio without resizing the window.
    if (changed) dispatchEvent(new Event("resize"));
  }

  trackPixelRatio();

  // The browser would drag a picture of the link at the size it has before scaling.
  addEventListener("dragstart", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      event.preventDefault();
    }
  });
  // Ctrl+wheel moves the width bar instead of zooming; Alt+wheel is Firefox's Back and Forward.
  addEventListener("wheel", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) event.preventDefault();
  }, { passive: false });
  addEventListener("keydown", (event) => {
    if (
      (event.ctrlKey || event.metaKey) &&
      ["+", "-", "=", "_"].includes(event.key)
    ) {
      event.preventDefault();
    }
  });
}
