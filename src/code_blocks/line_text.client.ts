/// <reference lib="dom" />

export function lineText(line: Element): string {
  return [...line.childNodes]
    .filter((n) => !(n instanceof Element && n.classList.contains("ln")))
    .map((n) => n.textContent).join("");
}
