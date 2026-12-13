"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "@/src/components/Reveal";
import { projects } from "@/src/lib/content";
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  prefersReducedMotion,
} from "@/src/lib/gsap";
import Image from "next/image";

const VISIBLE = 4;
type Project = (typeof projects)[number];

function Row({ p, i }: { p: Project; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const peekRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const line = ref.current?.querySelector(".work-row__line");
      if (line && !prefersReducedMotion()) {
        gsap.from(line, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: line, start: "top 92%", once: true },
        });
      }

      if (peekRef.current) {
        gsap.set(peekRef.current, {
          y: 28,
          rotation: -3,
          scale: 0.94,
          opacity: 0,
        });
      }
    },
    { scope: ref },
  );

  const handlePointerEnter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion() || !peekRef.current)
      return;
    gsap.to(peekRef.current, {
      y: -14,
      rotation: 2.5,
      scale: 1,
      opacity: 1,
      duration: 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const handlePointerLeave = () => {
    if (!peekRef.current) return;
    gsap.to(peekRef.current, {
      y: 28,
      rotation: -3,
      scale: 0.94,
      opacity: 0,
      duration: 0.3,
      ease: "power2.inOut",
      overwrite: "auto",
    });
  };

  return (
    <a
      ref={ref}
      className={`work-row work-row--${i % 4}`}
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${p.title}, ${p.stack}. Opens in a new tab`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <i className="work-row__line" />
      <span className="work-row__fill" />
      <Reveal as="span" className="work-row__t display">
        {p.title}
      </Reveal>
      <span className="work-row__meta">{p.stack}</span>

      {p.image && (
        <span
          ref={peekRef}
          className="work-row__peek"
          aria-hidden="true"
          style={{ position: "relative", display: "inline-block" }}
        >
          <Image
            src={p.image}
            alt=""
            fill
            sizes="320px"
            className="object-cover"
          />
        </span>
      )}
    </a>
  );
}

export default function Work() {
  const [open, setOpen] = useState(false);
  const more = projects.slice(VISIBLE);

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [open]);

  return (
    <section className="work" id="work">
      <div className="work__head">
        <Reveal as="h2" className="work__title display">
          Recent projects
        </Reveal>
        <p className="work__note">
          Live builds you can open and click through. More case studies are on
          the way.
        </p>
      </div>

      <div className="work-list">
        {projects.slice(0, VISIBLE).map((p, i) => (
          <Row key={p.title} p={p} i={i} />
        ))}
        {open &&
          more.map((p, i) => <Row key={p.title} p={p} i={i + VISIBLE} />)}
      </div>

      {more.length > 0 && (
        <div className="work__more">
          <button
            type="button"
            className="btn btn--ghost"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "See less" : `See more (${more.length})`}
          </button>
        </div>
      )}
    </section>
  );
}
