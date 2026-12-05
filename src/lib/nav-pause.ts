let navPauseUntil = 0;
let navPauseFromHref = "";
let listenerAttached = false;

export function attachNavPauseListener(): void {
  if (listenerAttached || typeof document === "undefined") return;
  listenerAttached = true;

  document.addEventListener(
    "click",
    (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const target = e.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;
      const rawHref = anchor.getAttribute("href") || "";
      if (!rawHref.startsWith("/")) return;
      const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (rawHref === current) return;

      navPauseFromHref = window.location.href;
      navPauseUntil = performance.now() + 3500;
    },
    true
  );
}

export function isNavPaused(): boolean {
  if (navPauseUntil === 0 || typeof window === "undefined") return false;
  if (window.location.href !== navPauseFromHref) {
    navPauseUntil = 0;
    return false;
  }
  if (performance.now() >= navPauseUntil) {
    navPauseUntil = 0;
    return false;
  }
  return true;
}
