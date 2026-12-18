// `marker` is markup only pages using the feature contain; without one it is on every page.
export type Feature = { css: string; script?: string; marker?: string };

// `fn` ships to the browser as its source text, so it must use nothing from outside itself.
export function inline<Args extends unknown[]>(
  fn: (...args: Args) => void,
  ...args: Args
): string {
  const sources = args.map((arg) =>
    typeof arg === "function" ? String(arg) : JSON.stringify(arg)
  );
  return `(${fn})(${sources.join(",")});`;
}
