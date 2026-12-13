"use client";

import { useEffect, useRef } from "react";
import ShaderBackground from "@/src/components/ShaderBackground";
import Reveal from "@/src/components/Reveal";
import { gsap, useGSAP, onReady, prefersReducedMotion } from "@/src/lib/gsap";
import { scrollToId } from "@/src/lib/scroll";

function Word({ text }: { text: string }) {
  return (
    <div className="hero__word" aria-hidden="true">
      <span className="mask">
        <span className="hero__measure">
          {text.split("").map((c, i) => (
            <span className="ch" key={i}>
              {c}
            </span>
          ))}
        </span>
      </span>
    </div>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  // Letters rise in once the preloader lifts.
  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      const chars = gsap.utils.toArray<HTMLElement>(".ch", root.current);
      gsap.set(chars, { yPercent: 125 });
      return onReady(() => {
        gsap.to(chars, { yPercent: 0, duration: 1.5, ease: "expo.out", stagger: 0.05 });
      });
    },
    { scope: root }
  );

  // Scale the wordmark so "DevDynamo" spans the full width on any screen.
  useEffect(() => {
    const el = root.current;
    const word = el?.querySelector<HTMLElement>(".hero__word");
    const inner = el?.querySelector<HTMLElement>(".hero__measure");
    if (!word || !inner) return;

    const fit = () => {
      const avail = word.clientWidth;
      if (!avail) return;
      word.style.fontSize = "100px";
      const w = inner.getBoundingClientRect().width;
      if (w > 0) word.style.fontSize = `${((100 * avail) / w) * 0.995}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <section className="hero" ref={root} id="top">
      <ShaderBackground />
      <h1 className="sr-only">DevDynamo</h1>

      <Reveal as="p" className="hero__tag" waitReady delay={0.4}>
        We architect high-performance, stunning digital experiences for forward-thinking startups.
      </Reveal>

      <div className="hero__bottom">
        <div className="hero__cta">
          <a className="btn btn--solid" href="#work" onClick={(e) => go(e, "#work")}>
            Explore work
          </a>
          <a className="hero__link" href="#contact" onClick={(e) => go(e, "#contact")}>
            Contact us
          </a>
        </div>
        <Word text="DevDynamo" />
      </div>
    </section>
  );
}
