"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, onReady, prefersReducedMotion } from "@/src/lib/gsap";
import { scrollToId } from "@/src/lib/scroll";

type LenisWindow = Window & { __lenis?: Lenis };

export default function SmoothScroll() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    if (prefersReducedMotion()) {
      return () => window.removeEventListener("load", refresh);
    }

    const lenis = new Lenis({ lerp: 0.1 });
    (window as LenisWindow).__lenis = lenis;

    lenis.stop(); // locked until the preloader is done
    const unsubscribe = onReady(() => lenis.start());

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      unsubscribe();
      gsap.ticker.remove(tick);
      window.removeEventListener("load", refresh);
      lenis.destroy();
      delete (window as LenisWindow).__lenis;
    };
  }, []);

  // Moving between pages: start at the top (or at the #section in the link) and re-measure everything.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const hash = window.location.hash;
    const lenis = (window as LenisWindow).__lenis;
    if (!hash) {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
    }
    const t = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (hash) scrollToId(hash);
    }, hash ? 700 : 150);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return null;
}
