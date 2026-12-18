/// <reference lib="dom" />

export function box(pageWidth: number, pageZoom: number) {
  const root = document.documentElement;
  const storageKey = "box-width";
  const clampWidth = (fraction: number) =>
    Math.min(1, Math.max(0.25, fraction));
  // screen.width / outerWidth stays unchanged by browser zoom.
  const screenWidth = () =>
    outerWidth ? innerWidth * screen.width / outerWidth : screen.width;
  let tipSize = 0;
  let positionTip = () => {};

  function applyWidth(fraction: number) {
    tipSize = Math.max(screenWidth() * 0.006, 14 / devicePixelRatio);
    root.style.setProperty("--box", fraction * 100 + "vw");
    // innerWidth is rounded to whole CSS pixels, which differ per zoom.
    const viewportWidth = root.getBoundingClientRect().width || innerWidth;
    root.style.setProperty(
      "--scale",
      String(
        fraction * viewportWidth * devicePixelRatio / (pageWidth * pageZoom),
      ),
    );
    root.style.setProperty("--tip-size", tipSize + "px");
    positionTip();
  }

  function storedWidth() {
    try {
      return clampWidth(Number(localStorage.getItem(storageKey)) || 0.5);
    } catch {
      return 0.5;
    }
  }

  function createHandle() {
    const handle = document.createElement("div");
    handle.className = "box-handle";
    handle.tabIndex = 0;
    handle.setAttribute("role", "separator");
    handle.setAttribute("aria-orientation", "vertical");
    handle.setAttribute(
      "aria-label",
      "Text width: drag, use arrow keys, or press Ctrl with + or -; double-click resets",
    );
    const tip = document.createElement("div");
    tip.className = "box-tip";
    tip.setAttribute("aria-hidden", "true");
    tip.innerHTML = "<div><b>Drag</b> or <kbd>Ctrl +/−</kbd> to resize</div>" +
      "<div><b>Double-click</b> to reset</div>";
    handle.append(tip);
    return handle;
  }

  let widthFraction = storedWidth();
  applyWidth(widthFraction);
  addEventListener("resize", () => applyWidth(widthFraction), {
    passive: true,
  });
  addEventListener("DOMContentLoaded", () => {
    const handle = createHandle();
    positionTip = () => {
      const availableWidth = (1 - widthFraction) * innerWidth;
      handle.classList.toggle("tip-left", availableWidth < 20 * tipSize);
    };

    function setWidth(fraction: number, save: boolean) {
      widthFraction = clampWidth(fraction);
      applyWidth(widthFraction);
      handle.setAttribute(
        "aria-valuenow",
        String(Math.round(widthFraction * 100)),
      );
      if (save) {
        try {
          localStorage.setItem(storageKey, String(widthFraction));
        } catch {
          // Blocked storage: the width lasts for this visit only.
        }
      }
    }

    setWidth(widthFraction, false);

    let pendingFrame = 0;
    let dragFraction: number | null = null;
    handle.addEventListener("pointerdown", (event) => {
      handle.setPointerCapture(event.pointerId);
      handle.classList.add("dragging");
      event.preventDefault();
    });
    handle.addEventListener("pointermove", (event) => {
      handle.style.setProperty("--tip-y", event.clientY + "px");
      if (!handle.hasPointerCapture(event.pointerId)) return;
      dragFraction = event.clientX / innerWidth;
      pendingFrame ||= requestAnimationFrame(() => {
        pendingFrame = 0;
        setWidth(dragFraction ?? widthFraction, false);
      });
    });
    handle.addEventListener("lostpointercapture", () => {
      handle.classList.remove("dragging");
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      setWidth(dragFraction ?? widthFraction, true);
      dragFraction = null;
    });
    // A double-click would also select the text nearest the handle.
    handle.addEventListener("mousedown", (event) => event.preventDefault());
    handle.addEventListener("dblclick", () => setWidth(0.5, true));
    handle.addEventListener("keydown", (event) => {
      let step = 0;
      if (event.key === "ArrowLeft") step = -0.05;
      else if (event.key === "ArrowRight") step = 0.05;
      if (step) {
        event.preventDefault();
        setWidth(widthFraction + step, true);
      }
    });
    addEventListener("keydown", (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      // Not cancelled, so the browser also returns its own zoom to 100%.
      if (event.key === "0") return setWidth(0.5, true);
      let step = 0;
      if (event.key === "+" || event.key === "=") step = 0.05;
      else if (event.key === "-" || event.key === "_") step = -0.05;
      if (step) {
        event.preventDefault();
        setWidth(widthFraction + step, true);
      }
    });
    addEventListener("wheel", (event) => {
      if (!event.ctrlKey && !event.metaKey || !event.deltaY) return;
      // A touchpad pinch arrives as many small Ctrl+wheel events; a wheel notch is one large one.
      const step = Math.min(0.05, Math.max(-0.05, -event.deltaY * 0.005));
      setWidth(widthFraction + step, true);
    }, { passive: true });
    document.body.append(handle);
  });
}
