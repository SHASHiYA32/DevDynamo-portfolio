"use client";

import { useRef } from "react";
import Logo from "@/src/components/Logo";
import { gsap, useGSAP, prefersReducedMotion } from "@/src/lib/gsap";

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const html = document.documentElement;

      const ready = () => {
        html.classList.remove("is-loading");
        html.dataset.ready = "true";
        window.dispatchEvent(new Event("dd:ready"));
      };

      if (prefersReducedMotion()) {
        el.style.display = "none";
        ready();
        return;
      }

      const strokes = el.querySelectorAll<SVGGeometryElement>("[data-draw]");
      const counter = { v: 0 };
      gsap.set(strokes, { strokeDasharray: 1, strokeDashoffset: 1 });

      gsap
        .timeline({ defaults: { ease: "power2.inOut" } })
        .to(strokes, { strokeDashoffset: 0, duration: 0.85, stagger: { each: 0.016, from: "center" } }, 0)
        .to(
          counter,
          {
            v: 100,
            duration: 1.25,
            ease: "power1.inOut",
            onUpdate: () => {
              if (count.current) count.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
            },
          },
          0
        )
        .to(".preloader__ui", { autoAlpha: 0, y: -16, duration: 0.45, ease: "power2.in" }, 1.35)
        .to(el, { yPercent: -100, duration: 0.95, ease: "expo.inOut" }, 1.6)
        // Fire "ready" while the curtain is still lifting so the hero reveal starts underneath it.
        .add(ready, 2.0)
        .set(el, { display: "none" });
    },
    { scope: root }
  );

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <Logo className="preloader__logo preloader__ui" gradientId="dd-grad-pre" />
      <span className="preloader__count preloader__ui" ref={count}>
        000
      </span>
      <span className="preloader__name preloader__ui">DevDynamo</span>
    </div>
  );
}
