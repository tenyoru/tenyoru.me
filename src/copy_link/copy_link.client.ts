/// <reference lib="dom" />

export function copyLinks() {
  addEventListener("click", async (e) => {
    const link = e.target instanceof Element
      ? e.target.closest<HTMLAnchorElement>("a[data-copied]")
      : null;
    if (
      !link || !navigator.clipboard || e.button || e.ctrlKey || e.metaKey ||
      e.shiftKey || e.altKey
    ) {
      return;
    }
    e.preventDefault();
    const r = link.getBoundingClientRect();
    const at = e.clientX || e.clientY
      ? { x: e.clientX, y: e.clientY }
      : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    try {
      await navigator.clipboard.writeText(link.href);
    } catch {
      location.href = link.href;
      return;
    }
    const page = document.querySelector<HTMLElement>(".page")!;
    const box = page.getBoundingClientRect();
    const k = box.width / page.offsetWidth;
    const note = document.createElement("div");
    note.className = "copied-note";
    note.setAttribute("role", "status");
    note.textContent = link.dataset.copied!;
    note.style.top = (at.y - box.top) / k + "px";
    page.append(note);
    // The note is centered on its left; a link at the page's edge would push it outside.
    const half = note.offsetWidth / 2;
    const edge = parseFloat(getComputedStyle(page).paddingLeft) + half;
    note.style.left = Math.max(
      edge,
      Math.min(page.offsetWidth - edge, (at.x - box.left) / k),
    ) + "px";
    setTimeout(() => note.remove(), 1200);
  });
}
