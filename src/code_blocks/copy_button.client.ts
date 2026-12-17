/// <reference lib="dom" />

import type { clipboardButton } from "./clipboard_button.client.ts";
import type { lineText as textOfLine } from "./line_text.client.ts";

export function copyButton(
  button: typeof clipboardButton,
  lineText: typeof textOfLine,
) {
  addEventListener("DOMContentLoaded", () => {
    const codeText = (pre: HTMLElement) => {
      const lines = [...pre.querySelectorAll(".line")];
      return lines.length
        ? lines.map(lineText).join("\n")
        : pre.textContent ?? "";
    };
    for (const wrap of document.querySelectorAll<HTMLElement>(".code")) {
      const pre = wrap.querySelector("pre")!;
      const copy = button("copy", "Copy code", () => codeText(pre));
      copy.className = "copy";
      wrap.append(copy);
    }
  });
}
