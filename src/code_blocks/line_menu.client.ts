/// <reference lib="dom" />

import type { clipboardButton } from "./clipboard_button.client.ts";
import type { lineText as textOfLine } from "./line_text.client.ts";

export function lineMenu(
  button: typeof clipboardButton,
  lineText: typeof textOfLine,
) {
  let tip: HTMLDivElement | null = null;
  let tipTimer: ReturnType<typeof setTimeout> | undefined;

  function close() {
    clearTimeout(tipTimer);
    tip?.remove();
    tip = null;
  }

  function buildMenu(lines: Element[], link: string) {
    const menu = document.createElement("div");
    menu.className = "line-tip";
    menu.setAttribute("role", "menu");
    menu.append(
      button(
        "link",
        "Copy a link to the selected lines",
        () => location.origin + location.pathname + location.search + link,
        close,
      ),
      button(
        lines.length > 1 ? "lines" : "line",
        "Copy the selected lines",
        () => lines.map(lineText).join("\n"),
        close,
      ),
    );
    for (const item of menu.children) item.setAttribute("role", "menuitem");
    return menu;
  }

  function placeMenu(
    menu: HTMLDivElement,
    wrap: HTMLElement,
    point: { x: number; y: number },
  ) {
    // The page is scaled: convert window px to the block's own px.
    const box = wrap.getBoundingClientRect();
    const scale = box.width / wrap.offsetWidth;
    const gap = 6;
    const fits = point.y + gap + menu.offsetHeight * scale < innerHeight;
    menu.style.left = (point.x - box.left) / scale + gap + "px";
    menu.style.top = (point.y - box.top) / scale +
      (fits ? gap : -gap - menu.offsetHeight) + "px";
  }

  function startTimer() {
    tipTimer = setTimeout(close, 4000);
  }

  function show(
    pre: HTMLElement,
    lines: Element[],
    link: string,
    point: { x: number; y: number },
  ) {
    close();
    tip = buildMenu(lines, link);
    const wrap = pre.parentElement!;
    wrap.append(tip);
    placeMenu(tip, wrap, point);
    listenToMenu(tip);
    startTimer();
  }

  function onPointerEnter() {
    clearTimeout(tipTimer);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") close();
  }

  function listenToMenu(menu: HTMLDivElement) {
    menu.addEventListener("pointerenter", onPointerEnter);
    menu.addEventListener("pointerleave", startTimer);
  }
  addEventListener("keydown", onKeyDown);
  return { show, close };
}
