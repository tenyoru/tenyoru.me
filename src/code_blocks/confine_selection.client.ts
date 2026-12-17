/// <reference lib="dom" />

export function confineSelection() {
  function onDOMContentLoaded() {
    let pointer: { x: number; y: number } | null = null;
    let source: HTMLElement | null = null;

    function blockOf(node: EventTarget | null) {
      const element = node instanceof Text ? node.parentElement : node;
      return element instanceof Element
        ? element.closest<HTMLElement>("pre.shiki")
        : null;
    }

    function clamp(value: number, min: number, max: number) {
      return Math.min(max, Math.max(min, value));
    }

    function pointInside(pre: HTMLElement, code: HTMLElement) {
      if (!pointer) return null;
      const box = pre.getBoundingClientRect();
      const text = code.getBoundingClientRect();
      const lineNumber = pre.querySelector(".ln")?.getBoundingClientRect();
      const textLeft = lineNumber ? lineNumber.right : text.left;
      return {
        x: clamp(pointer.x, Math.max(box.left, textLeft) + 1, box.right - 2),
        y: clamp(pointer.y, text.top + 1, text.bottom - 2),
      };
    }

    function textPosition(
      pre: HTMLElement,
      point: { x: number; y: number },
    ): [Node, number] | null {
      const position = document.caretPositionFromPoint?.(point.x, point.y);
      const range = position ? null : (document as Document & {
        caretRangeFromPoint?: (x: number, y: number) => Range | null;
      }).caretRangeFromPoint?.(point.x, point.y);
      const node = position ? position.offsetNode : range?.startContainer;
      if (!node || !pre.contains(node) || blockOf(node) !== pre) return null;
      const element = node instanceof Text ? node.parentElement : node;
      if (element instanceof Element && element.closest(".ln")) return null;
      const offset = position ? position.offset : range?.startOffset ?? 0;
      return [node, offset];
    }

    function confine() {
      const selection = getSelection();
      if (!selection || !selection.anchorNode || !selection.focusNode) return;
      const pre = blockOf(selection.anchorNode);
      if (!pre || selection.isCollapsed || pre.contains(selection.focusNode)) {
        return;
      }
      const code = pre.querySelector("code")!;
      const range = document.createRange();
      range.selectNodeContents(code);
      const before =
        range.comparePoint(selection.focusNode, selection.focusOffset) < 0;
      const point = pointInside(pre, code);
      const position = point ? textPosition(pre, point) : null;
      const [node, offset] = position ??
        [code, before ? 0 : code.childNodes.length];
      selection.setBaseAndExtent(
        selection.anchorNode,
        selection.anchorOffset,
        node,
        offset,
      );
    }

    function onPointerChange(e: PointerEvent) {
      pointer = e.buttons & 1 ? { x: e.clientX, y: e.clientY } : null;
    }

    function onPointerDown(e: PointerEvent) {
      source = e.button === 0 &&
          !(e.target instanceof Element && e.target.closest(".ln"))
        ? blockOf(e.target)
        : null;
      if (!source) return;
      document.documentElement.classList.add("selecting-code");
      source.classList.add("selecting");
    }

    function onPointerRelease() {
      if (!source) return;
      confine();
      document.documentElement.classList.remove("selecting-code");
      source.classList.remove("selecting");
      source = null;
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "a" || !(e.ctrlKey || e.metaKey) || e.altKey) return;
      const pre = blockOf(getSelection()?.anchorNode ?? null) ??
        blockOf(document.activeElement);
      if (!pre) return;
      e.preventDefault();
      getSelection()?.selectAllChildren(pre.querySelector("code")!);
    }

    for (const type of ["pointerdown", "pointermove", "pointerup"] as const) {
      addEventListener(type, onPointerChange, { passive: true });
    }
    addEventListener("pointerdown", onPointerDown);
    addEventListener("pointerup", onPointerRelease);
    addEventListener("pointercancel", onPointerRelease);
    document.addEventListener("selectionchange", confine);
    addEventListener("keydown", onKeyDown);
  }

  addEventListener("DOMContentLoaded", onDOMContentLoaded);
}
