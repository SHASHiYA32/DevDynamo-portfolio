import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs `cb` once the preloader has finished (or immediately if it already has). Returns an unsubscribe. */
export function onReady(cb: () => void): () => void {
  if (document.documentElement.dataset.ready === "true") {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener("dd:ready", handler, { once: true });
  return () => window.removeEventListener("dd:ready", handler);
}
