"use client";

import { useRef } from "react";
import Image from "next/image";
import Reveal from "../Reveal";
import { projects } from "@/src/lib/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/src/lib/gsap";
import "./work.css";

type Project = (typeof projects)[number];

function Card({ p }: { p: Project }) {
  const root = useRef<HTMLAnchorElement>(null);
  const media = useRef<HTMLSpanElement>(null);
  const zoom = useRef<HTMLSpanElement>(null);
  const info = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const move = useRef<{ x: (n: number) => void; y: (n: number) => void } | null>(null);
  const image = p.image?.trim();

  useGSAP(
    () => {
      const m = media.current;
      const z = zoom.current;
      const inf = info.current;
      const b = bubble.current;

      if (b && m) {
        gsap.set(b, { scale: 0, autoAlpha: 0 });
        move.current = {
          x: gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }),
          y: gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" }),
        };
      }

      if (prefersReducedMotion() || !m || !z || !inf) return;
      const trigger = { trigger: m, start: "top 88%", once: true };
      gsap.from(m, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, ease: "expo.out", scrollTrigger: trigger });
      gsap.from(z, { scale: 1.25, duration: 1.8, ease: "expo.out", scrollTrigger: trigger });
      gsap.from(inf, { y: 24, autoAlpha: 0, duration: 1, delay: 0.15, ease: "expo.out", scrollTrigger: trigger });
    },
    { scope: root }
  );

  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion() || !bubble.current) return;
    gsap.to(bubble.current, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(2)", overwrite: "auto" });
  };

  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !bubble.current) return;
    gsap.to(bubble.current, { scale: 0, autoAlpha: 0, duration: 0.3, ease: "power2.in", overwrite: "auto" });
  };

  const track = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !media.current || !move.current) return;
    const r = media.current.getBoundingClientRect();
    move.current.x(e.clientX - r.left);
    move.current.y(e.clientY - r.top);
  };

  return (
    <a
      ref={root}
      className="wcard"
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${p.title}, ${p.stack}. Opens in a new tab`}
      onPointerEnter={enter}
      onPointerMove={track}
      onPointerLeave={leave}
    >
      <span className="wcard__media" ref={media}>
        <span className="wcard__zoom" ref={zoom}>
          {image && <Image src={image} alt={`${p.title} preview`} fill sizes="(min-width: 900px) 45vw, 100vw" />}
        </span>
        <span className="wcard__shade" aria-hidden="true" />
        <span className="wcard__bubble" ref={bubble} aria-hidden="true">
          Visit
        </span>
      </span>

      <span className="wcard__info" ref={info}>
        <span className="wcard__title display">{p.title}</span>
        <span className="wcard__meta">{p.stack}</span>
      </span>
    </a>
  );
}

export default function WorkIndex() {
  return (
    <section className="wpage" aria-label="All projects">
      <div className="wpage__head">
        <Reveal as="h1" className="wpage__title display" waitReady>
          Work
        </Reveal>
        <div className="wpage__side">
          <p className="wpage__lede">Live builds you can open and click through. New projects are added as they ship.</p>
          <p className="wpage__count">{String(projects.length).padStart(2, "0")} projects</p>
        </div>
      </div>

      <div className="wgrid">
        {projects.map((p, i) => (
          <Card key={`${p.title}-${i}`} p={p} />
        ))}
      </div>
    </section>
  );
}
