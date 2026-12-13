"use client";

import { useRef } from "react";
import Image from "next/image";
import { contact, founder, roles } from "@/src/lib/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/src/lib/gsap";

export default function Team() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;

      const reduced = prefersReducedMotion();

      // 1. Rotating role words
      const words = gsap.utils.toArray<HTMLElement>(".team__word", section);
      if (!reduced && words.length > 1) {
        gsap.set(words.slice(1), { yPercent: 110, autoAlpha: 1 });
      }
      let i = 0;
      let call: ReturnType<typeof gsap.delayedCall> | undefined;
      if (!reduced && words.length > 1) {
        const next = () => {
          const cur = words[i];
          i = (i + 1) % words.length;
          const nxt = words[i];
          gsap
            .timeline()
            .to(cur, { yPercent: -110, duration: 0.8, ease: "expo.inOut" })
            .fromTo(
              nxt,
              { yPercent: 110 },
              { yPercent: 0, duration: 0.8, ease: "expo.inOut" },
              "<",
            );
          call = gsap.delayedCall(2.6, next);
        };
        call = gsap.delayedCall(2.6, next);
      }

      // 2. Interactive Lanyard & 3D Badge Physics
      const mount = section.querySelector<HTMLElement>(".team__mount");
      const badge = section.querySelector<HTMLElement>(".team__badge");
      const strap = section.querySelector<HTMLElement>(".team__strap");
      const card = section.querySelector<HTMLElement>(".team__card");

      if (!mount || !badge || !strap || !card) {
        return () => call?.kill();
      }

      const REST_STRAP = 44; // Resting lanyard length in px
      const state = {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        angle: reduced ? 0 : -11,
        vAngle: 0,
        spinY: 0,
        vSpinY: 0,
        dragging: false,
        grabOffsetX: 0,
        grabOffsetY: 0,
        lastPointerX: 0,
        lastPointerY: 0,
        pointerVx: 0,
        pointerVy: 0,
      };

      // Entrance swing when scrolled into view
      if (!reduced) {
        gsap.to(state, {
          angle: 0,
          duration: 0.4,
          scrollTrigger: {
            trigger: mount,
            start: "top 65%",
            once: true,
            onEnter: () => {
              state.vAngle = 3.2;
              state.vSpinY = 2.4;
            },
          },
        });
      }

      const getAnchorCenter = () => {
        const rect = mount.getBoundingClientRect();
        return {
          ax: rect.left + rect.width / 2,
          ay: rect.top + 14, // Center of the top anchor ring
        };
      };

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        e.preventDefault();

        const { ax, ay } = getAnchorCenter();
        state.dragging = true;
        state.grabOffsetX = e.clientX - (ax + state.x);
        state.grabOffsetY = e.clientY - (ay + REST_STRAP + state.y);
        state.lastPointerX = e.clientX;
        state.lastPointerY = e.clientY;
        state.pointerVx = 0;
        state.pointerVy = 0;

        badge.classList.add("is-grabbed");
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!state.dragging) return;

        const { ax, ay } = getAnchorCenter();
        const rawX = e.clientX - ax - state.grabOffsetX;
        const rawY = e.clientY - (ay + REST_STRAP) - state.grabOffsetY;

        // Soft elastic resistance when stretched far
        const dist = Math.hypot(rawX, rawY);
        const maxPull = 340;
        const factor = dist > maxPull ? maxPull / dist : 1;

        state.x = rawX * factor;
        state.y = rawY * factor;

        // Track throw velocity
        state.pointerVx = (e.clientX - state.lastPointerX) * 0.65;
        state.pointerVy = (e.clientY - state.lastPointerY) * 0.65;
        state.lastPointerX = e.clientX;
        state.lastPointerY = e.clientY;
      };

      const onPointerUp = () => {
        if (!state.dragging) return;
        state.dragging = false;
        badge.classList.remove("is-grabbed");

        // Transfer throw momentum into spring + pendulum + 3D card spin
        state.vx = state.pointerVx;
        state.vy = state.pointerVy;
        state.vAngle += -state.pointerVx * 0.14;
        state.vSpinY += state.pointerVx * 0.35;
      };

      badge.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);

      // Physics simulation loop (runs at 60fps via GSAP ticker)
      const updatePhysics = () => {
        if (!state.dragging) {
          // 1. Positional spring back to rest (0, 0)
          const stiffness = 0.085;
          const damping = 0.84;
          state.vx += -state.x * stiffness;
          state.vy += -state.y * stiffness;
          state.vx *= damping;
          state.vy *= damping;
          state.x += state.vx;
          state.y += state.vy;

          // 2. Pendulum swing + coupling from horizontal acceleration
          const gravityRestore = -0.055 * state.angle;
          const swingImpulse = -state.vx * 0.18;
          state.vAngle += gravityRestore + swingImpulse;
          state.vAngle *= 0.91;
          state.angle += state.vAngle;

          // 3. 3D Y-axis card spin (snaps to nearest 360° front face when slowing down)
          const nearestFront = Math.round(state.spinY / 360) * 360;
          const spinRestore = (nearestFront - state.spinY) * 0.028;
          state.vSpinY += spinRestore;
          state.vSpinY *= 0.93;
          state.spinY += state.vSpinY;
        } else {
          // While dragging: orient strap toward cursor and gently tilt card
          const strapEndX = state.x;
          const strapEndY = REST_STRAP + state.y;
          const pullAngle =
            (Math.atan2(strapEndY, strapEndX) * 180) / Math.PI - 90;
          state.angle += (pullAngle * 0.35 - state.angle) * 0.25;
          state.spinY += (state.pointerVx * 0.8 - (state.spinY % 360)) * 0.08;
        }

        // Compute dynamic lanyard strap vector from top anchor (0, 0) to badge grommet
        const endX = state.x;
        const endY = REST_STRAP + state.y;
        const strapLength = Math.max(18, Math.hypot(endX, endY));
        const strapAngle = (Math.atan2(endY, endX) * 180) / Math.PI - 90;

        strap.style.height = `${strapLength}px`;
        strap.style.transform = `translate3d(-50%, 0, 0) rotate(${strapAngle}deg)`;

        badge.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) rotate(${state.angle}deg)`;
        card.style.transform = `rotateY(${state.spinY}deg)`;
      };

      gsap.ticker.add(updatePhysics);

      return () => {
        call?.kill();
        gsap.ticker.remove(updatePhysics);
        badge.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("pointercancel", onPointerUp);
      };
    },
    { scope: root },
  );

  return (
    <section className="team" id="team" ref={root}>
      <div className="team__copy">
        <h2
          className="team__title display"
          aria-label={`Hello, I'm ${founder.name}, founder and lead developer`}
        >
          <span aria-hidden="true">
            <span className="team__line">Hello,</span>
            <span className="team__line">I&apos;m a</span>
            <span className="team__line team__rotator">
              {roles.map((r) => (
                <span className="team__word" key={r}>
                  {r}
                </span>
              ))}
            </span>
          </span>
        </h2>

        <p className="team__lede">{founder.name}, founder of DevDynamo.</p>
        <p className="team__bio">{founder.bio}</p>

        <div className="team__cta">
          <a
            className="btn btn--solid"
            href={founder.portfolio}
            target="_blank"
            rel="noopener noreferrer"
          >
            View portfolio
          </a>
          <a
            className="hero__link"
            href={contact.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>

        <p className="team__skills">{founder.skills}</p>
      </div>

      <div className="team__mount">
        {/* Top anchor ring fixed to the layout */}
        <span className="team__anchor" aria-hidden="true" />

        {/* Dynamic stretchable lanyard strap */}
        <div className="team__strap" aria-hidden="true">
          <span className="team__strap-mark">DEVDYNAMO</span>
        </div>

        {/* Grabbable badge suspended from the strap */}
        <div
          className="team__badge"
          role="img"
          aria-label={`Interactive ID badge of ${founder.name}`}
        >
          <span className="team__ring" aria-hidden="true" />
          <div className="team__card">
            <div className="team__photo team__face team__face--front">
              <Image
                src={founder.photo}
                alt={`Portrait of ${founder.name}`}
                fill
                draggable={false}
                sizes="(min-width: 900px) 24rem, 90vw"
              />
            </div>
            <div className="team__face team__face--back" aria-hidden="true">
              <span className="team__back-logo">DevDynamo</span>
              <span className="team__back-role">FOUNDER PASS</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
