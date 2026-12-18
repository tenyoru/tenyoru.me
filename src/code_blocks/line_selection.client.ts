/// <reference lib="dom" />

import type { clipboardButton } from "./clipboard_button.client.ts";
import type { lineMenu as createLineMenu } from "./line_menu.client.ts";
import type { lineText as textOfLine } from "./line_text.client.ts";

export function lineSelection(
  lineMenu: typeof createLineMenu,
  button: typeof clipboardButton,
  lineText: typeof textOfLine,
) {
  function start() {
    type LineRange = { pre: HTMLElement; from: number; to: number };
    let blocks: HTMLElement[] = [];
    let anchor: { pre: HTMLElement; lineNumber: number } | null = null;
    let drag: LineRange | null = null;
    let dragged = false;
    const { show, close } = lineMenu(button, lineText);

    function linesOf(pre: HTMLElement) {
      return [...pre.querySelectorAll(".line")];
    }

    function rangeBetween(pre: HTMLElement, from: number, to: number) {
      return { pre, from: Math.min(from, to), to: Math.max(from, to) };
    }

    function clear() {
      for (const line of document.querySelectorAll(".line.is-selected")) {
        line.classList.remove("is-selected");
      }
    }

    function select({ pre, from, to }: LineRange) {
      clear();
      linesOf(pre).forEach((line, index) => {
        const selected = index + 1 >= from && index + 1 <= to;
        line.classList.toggle("is-selected", selected);
      });
    }

    function hashOf({ pre, from, to }: LineRange) {
      const idPrefix = pre.dataset.lines + "-";
      return "#" + idPrefix + from + (to > from ? "-" + idPrefix + to : "");
    }

    function parse(hash: string): LineRange | null {
      const id = hash.slice(1);
      for (const pre of blocks) {
        const idPrefix = pre.dataset.lines + "-";
        if (!id.startsWith(idPrefix)) continue;
        const [first, second = first] = id.slice(idPrefix.length).split(
          "-" + idPrefix,
        );
        const from = Number(first), to = Number(second);
        if (!Number.isInteger(from) || !Number.isInteger(to)) continue;
        const range = rangeBetween(pre, from, to);
        range.from = Math.max(1, range.from);
        range.to = Math.min(linesOf(pre).length, range.to);
        if (range.from <= range.to) return range;
      }
      return null;
    }

    function apply(range: LineRange, point: { x: number; y: number }) {
      select(range);
      const link = hashOf(range);
      history.pushState(null, "", link);
      const lines = linesOf(range.pre).slice(range.from - 1, range.to);
      show(range.pre, lines, link, point);
    }

    function fromHash() {
      const range = parse(location.hash);
      close();
      if (!range) {
        clear();
        anchor = null;
        return;
      }
      select(range);
      anchor = { pre: range.pre, lineNumber: range.from };
      document.getElementById(range.pre.dataset.lines + "-" + range.from)
        ?.scrollIntoView({ block: "center" });
    }

    function numberOf(target: EventTarget | null) {
      const link = target instanceof Element ? target.closest(".ln") : null;
      const pre = link?.closest<HTMLElement>("pre[data-lines]");
      if (!pre || !link?.parentElement) return null;
      return { pre, lineNumber: linesOf(pre).indexOf(link.parentElement) + 1 };
    }

    function selectNumber(
      e: MouseEvent,
      number: { pre: HTMLElement; lineNumber: number },
    ) {
      e.preventDefault();
      const from = e.shiftKey && anchor?.pre === number.pre
        ? anchor.lineNumber
        : number.lineNumber;
      if (!e.shiftKey || anchor?.pre !== number.pre) anchor = number;
      if (!(e.target instanceof Element)) return;
      // A keyboard click has no pointer position: use the number's corner instead.
      const box = e.target.getBoundingClientRect();
      const onNumber = e.clientX >= box.left && e.clientX <= box.right &&
        e.clientY >= box.top && e.clientY <= box.bottom;
      const point = onNumber
        ? { x: e.clientX, y: e.clientY }
        : { x: box.right, y: box.bottom };
      apply(rangeBetween(number.pre, from, number.lineNumber), point);
    }

    function onPointerDown(e: PointerEvent) {
      const number = e.button === 0 && numberOf(e.target);
      if (!number) return;
      e.preventDefault();
      drag = rangeBetween(number.pre, number.lineNumber, number.lineNumber);
      dragged = false;
    }

    function onPointerMove(e: PointerEvent) {
      if (!drag) return;
      const number = numberOf(document.elementFromPoint(e.clientX, e.clientY));
      if (!number || number.pre !== drag.pre || number.lineNumber === drag.to) {
        return;
      }
      drag.to = number.lineNumber;
      dragged = true;
      select(rangeBetween(drag.pre, drag.from, drag.to));
    }

    function onPointerUp(e: PointerEvent) {
      if (drag && dragged) {
        anchor = { pre: drag.pre, lineNumber: drag.from };
        const point = { x: e.clientX, y: e.clientY };
        apply(rangeBetween(drag.pre, drag.from, drag.to), point);
      }
      drag = null;
    }

    function onClick(e: MouseEvent) {
      const number = numberOf(e.target);
      // The click ending a drag targets the element holding both ends, so skip it.
      if (dragged) {
        dragged = false;
        if (number) e.preventDefault();
        return;
      }
      if (number) {
        selectNumber(e, number);
        return;
      }
      if (
        (e.target instanceof Element && e.target.closest(".line-tip")) ||
        !document.querySelector(".line.is-selected")
      ) return;
      clear();
      close();
      anchor = null;
      history.pushState(null, "", location.pathname + location.search);
    }

    function onContentReady() {
      blocks = [...document.querySelectorAll<HTMLElement>("pre[data-lines]")];
      anchor = drag = null;
      fromHash();
    }

    onContentReady();
    addEventListener("contentready", onContentReady);
    addEventListener("hashchange", fromHash);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("click", onClick);
  }

  addEventListener("contentready", start, { once: true });
}
