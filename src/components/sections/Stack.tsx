"use client";

import { useRef } from "react";
import Reveal from "@/src/components/Reveal";
import { stack } from "@/src/lib/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/src/lib/gsap";

const rowA = stack.slice(0, 5);
const rowB = stack.slice(5);
// Repeat so the row is always wider than the screen, whatever the scroll position.
const repeat = <T,>(items: readonly T[], n: number) => Array.from({ length: n }, () => items).flat();

export default function Stack() {
  const root = useRef<HTMLElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const scrollTrigger = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo(a.current, { xPercent: 0 }, { xPercent: -20, ease: "none", scrollTrigger });
      gsap.fromTo(b.current, { xPercent: -20 }, { xPercent: 0, ease: "none", scrollTrigger });
    },
    { scope: root }
  );

  return (
    <section className="stack" ref={root} aria-label="Technology stack">
      <Reveal as="h2" className="stack__title display">
        Engineered with modern tools
      </Reveal>

      <div className="marquee" ref={a}>
        {repeat(rowA, 4).map((name, i) => (
          <span className="marquee__item" key={i} aria-hidden={i >= rowA.length}>
            {name}
          </span>
        ))}
      </div>
      <div className="marquee marquee--outline" ref={b}>
        {repeat(rowB, 5).map((name, i) => (
          <span className="marquee__item" key={i} aria-hidden={i >= rowB.length}>
            {name}
          </span>
        ))}
      </div>
    </section>
  );
}
