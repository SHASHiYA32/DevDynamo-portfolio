import type Lenis from "lenis";

type LenisWindow = Window & { __lenis?: Lenis };

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

export function scrollToId(selector: string) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;
  const lenis = (window as LenisWindow).__lenis;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: easeOutQuart });
  else el.scrollIntoView({ behavior: "smooth" });
}

export function scrollToTop() {
  const lenis = (window as LenisWindow).__lenis;
  if (lenis) lenis.scrollTo(0, { duration: 1.6, easing: easeOutQuart });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}
