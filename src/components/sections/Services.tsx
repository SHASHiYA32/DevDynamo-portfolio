"use client";

import { useRef } from "react";
import Image from "next/image";
import Reveal from "@/src/components/Reveal";
import { services } from "@/src/lib/content";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/src/lib/gsap";

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      const mediaEl = media.current;
      if (!section || !mediaEl) return;

      const mm = gsap.matchMedia();

      // Desktop: a sticky image panel that switches as each service passes the middle of the screen (or is hovered).
      mm.add("(min-width: 900px)", () => {
        const frames = gsap.utils.toArray<HTMLElement>(".svc-frame", mediaEl);
        const rows = gsap.utils.toArray<HTMLElement>(".svc-row", section);
        const instant = prefersReducedMotion();
        let current = 0;

        section.classList.add("is-switching");
        rows[0]?.classList.add("is-active");
        gsap.set(frames.slice(1), { autoAlpha: 0 });

        const show = (i: number) => {
          if (i === current) return;
          const prev = frames[current];
          const next = frames[i];
          current = i;
          rows.forEach((r, k) => r.classList.toggle("is-active", k === i));

          if (instant) {
            gsap.set(frames, { autoAlpha: 0 });
            gsap.set(next, { autoAlpha: 1 });
            return;
          }

          gsap.set(frames, { zIndex: 1 });
          gsap.set(prev, { zIndex: 2 });
          gsap.set(next, { zIndex: 3, autoAlpha: 1 });
          gsap.fromTo(
            next,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1,
              ease: "expo.inOut",
              overwrite: true,
              onComplete: () => {
                gsap.set(frames, { autoAlpha: 0 });
                gsap.set(next, { autoAlpha: 1 });
              },
            }
          );
          const img = next.querySelector("img");
          if (img) gsap.fromTo(img, { scale: 1.22 }, { scale: 1, duration: 1.5, ease: "expo.out", overwrite: true });
        };

        const cleanups: Array<() => void> = [];
        rows.forEach((row, i) => {
          ScrollTrigger.create({
            trigger: row,
            start: "top 55%",
            end: "bottom 55%",
            onToggle: (self) => self.isActive && show(i),
          });
          const enter = () => show(i);
          row.addEventListener("mouseenter", enter);
          cleanups.push(() => row.removeEventListener("mouseenter", enter));
        });

        return () => {
          section.classList.remove("is-switching");
          cleanups.forEach((fn) => fn());
        };
      });
    },
    { scope: root }
  );

  return (
    <section className="services" id="services" ref={root}>
      <Reveal as="h2" className="services__title display">
        All your enterprise needs, in one place
      </Reveal>

      <div className="services__body">
        <div className="services__list">
          {services.map((s) => (
            <article className="svc-row" key={s.title}>
              <h3 className="svc-row__title display">{s.title}</h3>
              <p className="svc-row__text">{s.text}</p>
              {/* Phones and small tablets get the image inline instead of the sticky panel */}
              <div className="svc-row__thumb">
                <Image src={s.img} alt={s.title} fill sizes="100vw" />
              </div>
            </article>
          ))}
        </div>

        <div className="services__media" ref={media} aria-hidden="true">
          {services.map((s) => (
            <div className="svc-frame" key={s.title}>
              <Image src={s.img} alt="" fill sizes="45vw" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
