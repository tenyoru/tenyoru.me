/// <reference lib="dom" />

// Draws one solid band per selected line: the browser's own highlight is ragged where fonts mix.
export function selection() {
  addEventListener("DOMContentLoaded", () => {
    const page = document.querySelector<HTMLElement>(".page")!;
    const layer = document.createElement("div");
    layer.className = "selection";
    page.append(layer);
    document.documentElement.classList.add("custom-selection");

    type Rect = { left: number; right: number; top: number; bottom: number };
    const textRects = (range: Range, only: Element | null) => {
      const out: Rect[] = [];
      const root = range.commonAncestorContainer;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node = root.nodeType === Node.TEXT_NODE ? root : walker.nextNode();
      for (; node; node = walker.nextNode()) {
        if (
          !range.intersectsNode(node) ||
          node.parentElement?.closest(".ln, button")
        ) {
          continue;
        }
        if (only && !only.contains(node)) continue;
        const part = document.createRange();
        part.selectNodeContents(node);
        if (node === range.startContainer) {
          part.setStart(node, range.startOffset);
        }
        if (node === range.endContainer) part.setEnd(node, range.endOffset);
        const clip = node.parentElement?.closest("pre")
          ?.getBoundingClientRect();
        for (const r of part.getClientRects()) {
          const left = clip ? Math.max(r.left, clip.left) : r.left;
          const right = clip ? Math.min(r.right, clip.right) : r.right;
          if (right > left && r.height > 0) {
            out.push({ left, right, top: r.top, bottom: r.bottom });
          }
        }
      }
      return out;
    };

    const collectRects = (selection: Selection): Rect[] => {
      const rects: Rect[] = [];
      // Clip to the starting code block now; confine_selection corrects the selection only later.
      const anchor = selection.anchorNode?.nodeType === Node.TEXT_NODE
        ? selection.anchorNode.parentElement
        : selection.anchorNode;
      const only = anchor instanceof Element
        ? anchor.closest("pre.shiki")
        : null;
      for (let i = 0; i < selection.rangeCount; i++) {
        if (!selection.getRangeAt(i).collapsed) {
          rects.push(...textRects(selection.getRangeAt(i), only));
        }
      }
      return rects;
    };

    const height = (rect: Rect) => rect.bottom - rect.top;
    const holdsCenter = (outer: Rect, inner: Rect) => {
      const center = (inner.top + inner.bottom) / 2;
      return center > outer.top && center < outer.bottom;
    };
    const groupLines = (rects: Rect[]): Rect[] => {
      const lines: Rect[] = [];
      const tallestFirst = rects.sort((a, b) => height(b) - height(a));
      for (const rect of tallestFirst) {
        const line = lines.find((line) =>
          holdsCenter(line, rect) || holdsCenter(rect, line)
        );
        if (line) {
          line.left = Math.min(line.left, rect.left);
          line.right = Math.max(line.right, rect.right);
          line.top = Math.min(line.top, rect.top);
          line.bottom = Math.max(line.bottom, rect.bottom);
        } else lines.push({ ...rect });
      }
      return lines.sort((a, b) => a.top - b.top);
    };

    const closeGaps = (lines: Rect[]) => {
      for (let i = 0; i + 1 < lines.length; i++) {
        const above = lines[i], below = lines[i + 1];
        if (below.top - above.bottom < height(above) / 2) {
          above.bottom = below.top = (above.bottom + below.top) / 2;
        }
      }
    };

    const drawBands = (lines: Rect[]) => {
      const box = page.getBoundingClientRect();
      const scale = box.width / page.offsetWidth;
      layer.replaceChildren(...lines.map((line) => {
        const band = document.createElement("div");
        band.style.left = (line.left - box.left) / scale + "px";
        band.style.top = (line.top - box.top) / scale + "px";
        band.style.width = (line.right - line.left) / scale + "px";
        band.style.height = height(line) / scale + "px";
        return band;
      }));
    };

    const draw = () => {
      frame = 0;
      const selection = getSelection();
      if (!selection) return;
      const rects = collectRects(selection);
      const lines = groupLines(rects);
      closeGaps(lines);
      drawBands(lines);
    };

    let frame = 0;
    const schedule = () => {
      frame ||= requestAnimationFrame(draw);
    };
    document.addEventListener("selectionchange", schedule);
    addEventListener("resize", schedule, { passive: true });
    document.addEventListener("scroll", () => {
      if (layer.firstChild) schedule();
    }, { capture: true, passive: true });
  });
}
