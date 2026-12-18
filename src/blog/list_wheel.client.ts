/// <reference lib="dom" />

// Browsers slow the wheel down inside the zoomed page, so the list is turned by hand: at normal
// speed, and stopping on whole rows.
export function listWheel() {
  function turn(list: HTMLElement) {
    let wanted = 0;
    let lastTurn = -Infinity;
    list.addEventListener("wheel", (event) => {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return;
      const end = list.scrollHeight - list.clientHeight;
      const atLimit = event.deltaY < 0
        ? list.scrollTop <= 0
        : list.scrollTop >= end - 1;
      if (atLimit) return;
      event.preventDefault();
      if (event.timeStamp - lastTurn > 300) wanted = list.scrollTop;
      lastTurn = event.timeStamp;
      const scale = list.getBoundingClientRect().height / list.offsetHeight;
      wanted = Math.min(end, Math.max(0, wanted + event.deltaY / scale));
      const row = list.querySelector("li")!.offsetHeight;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.scrollTo({
        top: wanted > end - row / 2 ? end : Math.round(wanted / row) * row,
        behavior: still ? "instant" : "smooth",
      });
    }, { passive: false });
  }

  addEventListener("contentready", () => {
    const list = document.querySelector<HTMLElement>(".post-list");
    if (list) turn(list);
  });
}
