/// <reference lib="dom" />

export function reload(boot: string) {
  setInterval(async () => {
    const now = await fetch("/__reload").then((r) => r.text(), () => boot);
    if (now !== boot) location.reload();
  }, 300);
}
