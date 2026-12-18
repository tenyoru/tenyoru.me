/// <reference lib="dom" />

export function scrollbar() {
  let controller = new AbortController();

  function addScrollbar(wrap: HTMLElement) {
    const pre = wrap.querySelector("pre")!;
    const bar = document.createElement("div");
    const thumb = document.createElement("div");
    let grab: { x: number; left: number } | null = null;
    bar.className = "scroll";
    bar.append(thumb);
    wrap.append(bar);
    pre.classList.add("custom-scroll");

    function update() {
      const shown = pre.clientWidth / pre.scrollWidth;
      bar.hidden = shown >= 1;
      thumb.style.width = shown * 100 + "%";
      thumb.style.left = pre.scrollLeft / pre.scrollWidth * 100 + "%";
    }

    // The page is scaled, so a drag is measured against the bar's width on screen.
    function perPixel() {
      return pre.scrollWidth / bar.getBoundingClientRect().width;
    }

    function onThumbPointerDown(e: PointerEvent) {
      thumb.setPointerCapture(e.pointerId);
      grab = { x: e.clientX, left: pre.scrollLeft };
      bar.classList.add("dragging");
      e.preventDefault();
    }

    function onThumbPointerMove(e: PointerEvent) {
      if (grab) {
        pre.scrollLeft = grab.left + (e.clientX - grab.x) * perPixel();
      }
    }

    function onLostPointerCapture() {
      grab = null;
      bar.classList.remove("dragging");
    }

    function onBarPointerDown(e: PointerEvent) {
      if (e.target !== bar) return;
      const offset = e.clientX - bar.getBoundingClientRect().left;
      pre.scrollLeft = offset * perPixel() - pre.clientWidth / 2;
    }

    update();
    pre.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update, {
      passive: true,
      signal: controller.signal,
    });
    thumb.addEventListener("pointerdown", onThumbPointerDown);
    thumb.addEventListener("pointermove", onThumbPointerMove);
    thumb.addEventListener("lostpointercapture", onLostPointerCapture);
    bar.addEventListener("pointerdown", onBarPointerDown);
  }

  function onContentReady() {
    controller.abort();
    controller = new AbortController();
    for (const wrap of document.querySelectorAll<HTMLElement>(".code")) {
      addScrollbar(wrap);
    }
  }

  addEventListener("contentready", onContentReady);
}
