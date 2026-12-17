/// <reference lib="dom" />

export function clipboardButton(
  label: string,
  aria: string,
  getText: () => string,
  done?: () => void,
) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.setAttribute("aria-label", aria);

  function reset() {
    button.textContent = label;
    done?.();
  }

  async function onClick() {
    let copied = true;
    try {
      await navigator.clipboard.writeText(getText());
    } catch {
      copied = false;
    }
    if (done) button.style.minWidth = button.offsetWidth + "px";
    const success = done ? "done" : "copied";
    const failure = done ? "fail" : "failed";
    button.textContent = copied ? success : failure;
    setTimeout(reset, 1200);
  }

  button.addEventListener("click", onClick);
  return button;
}
