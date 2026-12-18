import { assertEquals } from "@std/assert";
import { inline } from "../feature.ts";
import { clipboardButton } from "./clipboard_button.client.ts";
import { lineMenu } from "./line_menu.client.ts";
import { lineSelection } from "./line_selection.client.ts";
import { lineText } from "./line_text.client.ts";

// Runs the shipped script on a page with one numbered block and returns its document listeners.
function listenersFor(hash: string): string[] {
  const listeners: string[] = [];
  let started = false;
  const block = { dataset: { lines: "example" }, querySelectorAll: () => [] };
  const document = {
    querySelectorAll: (selector: string) =>
      selector === "pre[data-lines]" ? [block] : [],
    addEventListener: (type: string) => listeners.push(type),
  };
  const addEventListener = (type: string, listener: () => void) => {
    if (type === "contentready" && !started) {
      started = true;
      listener();
    }
  };
  const script = inline(lineSelection, lineMenu, clipboardButton, lineText);
  new Function("document", "location", "addEventListener", script)(
    document,
    { hash },
    addEventListener,
  );
  return listeners;
}

Deno.test("a malformed address leaves line numbers clickable", () => {
  const expected = ["pointerdown", "pointermove", "pointerup", "click"];
  assertEquals(listenersFor(""), expected);
  assertEquals(listenersFor("#%E0%A4%A"), expected);
});
