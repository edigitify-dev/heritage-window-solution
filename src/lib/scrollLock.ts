import type Lenis from "lenis";

/**
 * Lenis hijacks the wheel, so `body { overflow: hidden }` alone does not stop the page scrolling
 * behind an open drawer / menu. Overlays call lockScroll() / unlockScroll() (ref-counted) instead.
 */
let lenis: Lenis | null = null;
let locks = 0;

export const registerLenis = (l: Lenis | null) => {
  lenis = l;
  if (l && locks > 0) l.stop();
};

export function lockScroll() {
  locks++;
  lenis?.stop();
  document.body.style.overflow = "hidden";
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks === 0) {
    lenis?.start();
    document.body.style.overflow = "";
  }
}

export const scrollToTop = () => {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
};
