/// <reference lib="dom" />

import type { entrance as fadeIn } from "./entrance.client.ts";

// Opens the site's own pages without a reload. "contentready" fires on the window after the
// first load and after every swap.
export function pageSwap(entrance: typeof fadeIn) {
  const pages = new Map<string, Promise<string>>();
  const scripts = new Set<string>();
  let listTop = 0;

  function load(url: URL) {
    const address = url.origin + url.pathname;
    let page = pages.get(address);
    if (!page) {
      page = fetch(address).then((response) => {
        if (!response.ok) throw new Error(`${response.status} ${address}`);
        return response.text();
      });
      page.catch(() => pages.delete(address));
      pages.set(address, page);
    }
    return page;
  }

  // A page brings only the styles and scripts it uses.
  function swapAssets(next: Document) {
    document.title = next.title;
    const styles = document.getElementById("page-css")!;
    const nextStyles = next.getElementById("page-css")!;
    if (styles.textContent !== nextStyles.textContent) {
      styles.textContent = nextStyles.textContent;
    }
    for (const { textContent } of next.head.querySelectorAll("script")) {
      if (scripts.has(textContent)) continue;
      scripts.add(textContent);
      const script = document.createElement("script");
      script.textContent = textContent;
      document.head.append(script);
    }
  }

  function swapSide(next: Document) {
    const side = document.querySelector<HTMLElement>(".side");
    const nextSide = next.querySelector<HTMLElement>(".side");
    if (side?.dataset.src === nextSide?.dataset.src) return;
    side?.remove();
    if (nextSide) {
      document.querySelector(".page")!.after(document.adoptNode(nextSide));
    }
  }

  // A post's title: its heading, or the box around its link in the list on the other page.
  // Not the link itself: Chromium mismeasures inline elements in a zoomed page.
  function titleIn(page: ParentNode, otherPath: string) {
    return page.querySelector<HTMLElement>(".post-title") ??
      page.querySelector(`.post-list a[href="${otherPath}"]`)?.parentElement;
  }

  // Brings the list back to where it was, or to the article the reader comes from.
  function restoreList(title: HTMLElement | null | undefined) {
    const list = title?.closest<HTMLElement>(".post-list");
    const row = title?.closest("li");
    if (!list || !row) return;
    list.scrollTop = listTop;
    const end = row.offsetTop + row.offsetHeight;
    if (
      row.offsetTop < list.scrollTop || end > list.scrollTop + list.clientHeight
    ) list.scrollTop = row.offsetTop;
  }

  function isVisible(element: Element) {
    const { top, bottom } = element.getBoundingClientRect();
    return bottom > 0 && top < innerHeight;
  }

  async function swap(event: NavigateEvent, next: Document, oldPath: string) {
    const main = document.querySelector("main")!;
    const nextMain = document.adoptNode(next.querySelector("main")!);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const replace = (moving: Element | null) => {
      main.replaceWith(nextMain);
      swapAssets(next);
      swapSide(next);
      if (event.navigationType !== "traverse") scrollTo(0, 0);
      restoreList(nextTitle);
      event.scroll();
      dispatchEvent(new Event("contentready"));
      if (!still) entrance(nextMain, moving);
    };

    const title = titleIn(document, new URL(event.destination.url).pathname);
    const nextTitle = titleIn(nextMain, oldPath);
    listTop = document.querySelector(".post-list")?.scrollTop ?? listTop;
    const opensOrCloses = title && nextTitle && title.tagName !==
        nextTitle.tagName;
    if (
      still || !opensOrCloses || !isVisible(title) ||
      !document.startViewTransition
    ) return replace(null);

    title.style.viewTransitionName = "post-title";
    // A hovered row is dark on light; the title flies over the dark page.
    title.style.color = "var(--text)";
    nextTitle.style.viewTransitionName = "post-title";
    const transition = document.startViewTransition(() => {
      replace(nextTitle);
      if (!isVisible(nextTitle)) transition.skipTransition();
    });
    // The moving title is drawn above the page and would not scroll with it.
    const skip = () => transition.skipTransition();
    transition.ready.then(
      () => addEventListener("wheel", skip, { once: true, passive: true }),
      () => {},
    );
    transition.finished.finally(() => {
      removeEventListener("wheel", skip);
      nextTitle.style.viewTransitionName = "";
    });
    await transition.updateCallbackDone;
  }

  addEventListener("DOMContentLoaded", () => {
    for (const { textContent } of document.head.querySelectorAll("script")) {
      scripts.add(textContent);
    }
    dispatchEvent(new Event("contentready"));
  });

  if (!("navigation" in window)) return;

  const isOtherPage = (url: URL) =>
    url.origin === location.origin && url.pathname !== location.pathname &&
    !/\.\w+$/.test(url.pathname);

  navigation.addEventListener("navigate", (event) => {
    const url = new URL(event.destination.url);
    if (
      !event.canIntercept || event.downloadRequest !== null ||
      event.formData || !isOtherPage(url)
    ) return;
    const oldPath = location.pathname;
    load(new URL(location.href)).catch(() => {});
    event.intercept({
      async handler() {
        let html: string;
        try {
          html = await load(url);
        } catch {
          return location.reload();
        }
        if (event.signal.aborted) return;
        const next = new DOMParser().parseFromString(html, "text/html");
        await swap(event, next, oldPath);
      },
    });
  });

  // Resting on a link loads its page, so the click opens it at once.
  let resting: ReturnType<typeof setTimeout> | undefined;
  addEventListener("mouseover", (event) => {
    clearTimeout(resting);
    const link = (event.target as Element).closest<HTMLAnchorElement>(
      "a[href]",
    );
    if (!link || link.target || !isOtherPage(new URL(link.href))) return;
    resting = setTimeout(() => load(new URL(link.href)).catch(() => {}), 100);
  }, { passive: true });
}
