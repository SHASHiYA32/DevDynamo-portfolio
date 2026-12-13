"use client";

import { useRef } from "react";
import Link from "next/link";
import Reveal from "../Reveal";
import { projects } from "@/src/lib/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/src/lib/gsap";
import "./work.css";
import Image from "next/image";

const VISIBLE = 4;
type Project = (typeof projects)[number];
type Follow = {
  x: (n: number) => void;
  y: (n: number) => void;
  r: (n: number) => void;
};

function Row({ p, i }: { p: Project; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const showRef = useRef<HTMLSpanElement>(null); // fades / lifts the preview in and out
  const followRef = useRef<HTMLSpanElement>(null); // trails the cursor
  const imgRef = useRef<HTMLImageElement>(null);
  const follow = useRef<Follow | null>(null);
  const imageSrc = p.image?.trim();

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

      const a = showRef.current;
      const b = followRef.current;
      if (a && b) {
        gsap.set(a, { autoAlpha: 0, y: 30, rotation: -4, scale: 0.92 });
        follow.current = {
          x: gsap.quickTo(b, "x", { duration: 0.7, ease: "power3" }),
          y: gsap.quickTo(b, "y", { duration: 0.7, ease: "power3" }),
          r: gsap.quickTo(b, "rotation", { duration: 0.9, ease: "power3" }),
        };
      }
    },
    { scope: ref },
  );

  const showPeek = (isMouse: boolean) => {
    const a = showRef.current;
    if (!isMouse || prefersReducedMotion() || !a) return;
    gsap.to(a, {
      autoAlpha: 1,
      y: 0,
      rotation: 0,
      scale: 1,
      duration: 0.6,
      ease: "power3.out",
      overwrite: "auto",
    });
    if (imgRef.current) {
      gsap.fromTo(
        imgRef.current,
        { scale: 1.35 },
        { scale: 1, duration: 1, ease: "expo.out", overwrite: "auto" },
      );
    }
  };

  const hidePeek = () => {
    const a = showRef.current;
    if (!a) return;
    if (prefersReducedMotion()) {
      gsap.set(a, { autoAlpha: 0 });
      return;
    }
    gsap.to(a, {
      autoAlpha: 0,
      y: 30,
      rotation: -4,
      scale: 0.92,
      duration: 0.35,
      ease: "power2.inOut",
      overwrite: "auto",
    });
    follow.current?.x(0);
    follow.current?.y(0);
    follow.current?.r(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse" || !follow.current || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    follow.current.x(nx * 90);
    follow.current.y(ny * 60);
    follow.current.r(nx * 12);
  };

  return (
    <a
      ref={ref}
      className={`work-row work-row--${i % 4}`}
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${p.title}, ${p.stack}. Opens in a new tab`}
      onPointerEnter={(e) => showPeek(e.pointerType === "mouse")}
      onPointerMove={handlePointerMove}
      onPointerLeave={(e) => e.pointerType === "mouse" && hidePeek()}
      onFocus={() => showPeek(true)}
      onBlur={hidePeek}
    >
      <i className="work-row__line" aria-hidden="true" />
      <span className="work-row__fill" aria-hidden="true" />
      <Reveal as="span" className="work-row__t display">
        {p.title}
      </Reveal>
      <span className="work-row__meta">
        {p.stack}
        <svg className="work-row__go" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M7 17 17 7M8 7h9v9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      {imageSrc && (
        <span className="work-row__preview" aria-hidden="true">
          <span className="work-row__pv-a" ref={showRef}>
            <span className="work-row__pv-b" ref={followRef}>
              <span className="work-row__pv-c">
                <Image
                  ref={imgRef}
                  src={imageSrc}
                  alt=""
                  width={800}
                  height={600}
                  decoding="async"
                  loading="lazy"
                />
              </span>
            </span>
          </span>
        </span>
      )}
    </a>
  );
}

export default function Work() {
  const more = projects.slice(VISIBLE);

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
          <Row key={`${p.title}-${i}`} p={p} i={i} />
        ))}
      </div>

      {more.length > 0 && (
        <div className="work__more">
          <Link href="/work" className="btn btn--ghost">
            See more ({more.length})
          </Link>
        </div>
      )}
    </section>
  );
}
