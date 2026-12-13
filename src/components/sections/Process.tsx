"use client";

import { useRef } from "react";
import Reveal from "@/src/components/Reveal";
import { pillars, steps } from "@/src/lib/content";
import { gsap, useGSAP } from "@/src/lib/gsap";

export default function Process() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: pin the section and move the steps sideways. Everything else gets a plain vertical list.
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const t = track.current;
        if (!t || !pin.current) return;
        const distance = () => Math.max(0, t.scrollWidth - window.innerWidth);

        gsap.to(t, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin.current,
            start: "top top",
            end: () => "+=" + distance(),
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      });
    },
    { scope: root }
  );

  return (
    <>
      <section className="process" id="process" ref={root}>
        <div className="process__pin" ref={pin}>
          <div className="process__track" ref={track}>
            <div className="process__intro">
              <Reveal as="h2" className="display">
                An enterprise-grade process, built for absolute accountability.
              </Reveal>
            </div>

            {steps.map((s, i) => (
              <div className="step" key={s.title}>
                <span className="step__n">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="step__t display">{s.title}</h3>
                <p className="step__d">{s.text}</p>
              </div>
            ))}

            {/* The journey line, running sideways with the steps. Drawn and positioned by <Journey>. Keep this last. */}
            <svg className="process__line" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="process-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0" spreadMethod="reflect">
                  <stop offset="0" style={{ stopColor: "var(--blue)" }} />
                  <stop offset="1" style={{ stopColor: "var(--purple)" }} />
                </linearGradient>
              </defs>
              <path className="process__path" />
              {steps.map((s) => (
                <g className="process__place" key={s.title}>
                  <g className="process__pop">
                    <circle className="process__node" r="15" />
                    <circle className="process__core" r="5" />
                  </g>
                </g>
              ))}
              <circle className="process__head" r="7" />
            </svg>
          </div>
        </div>
      </section>

      <section className="pillars" aria-label="Our principles">
        {pillars.map((p) => (
          <div className="pillar" key={p.title}>
            <Reveal as="h3" className="display">
              {p.title}
            </Reveal>
            <p>{p.text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
