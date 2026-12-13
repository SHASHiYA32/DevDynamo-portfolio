"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "../Reveal";
import Stack from "./Stack";
import NavLink from "@/src/components/NavLink";
import { contact, founder, pillars } from "@/src/lib/content";
import { company, mission, story, timeline } from "@/src/lib/about";
import { gsap, useGSAP, prefersReducedMotion } from "@/src/lib/gsap";
import "./about.css";

export default function AboutPage() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;

      // Portrait rises in once the preloader is out of the way.
      const portrait = root.current.querySelector(".about-portrait");
      if (portrait) {
        gsap.from(portrait, {
          clipPath: "inset(100% 0% 0% 0%)",
          duration: 1.6,
          delay: 0.2,
          ease: "expo.out",
          scrollTrigger: { trigger: portrait, start: "top 90%", once: true },
        });
      }

      // The timeline rail fills as you scroll, and each milestone lights up when the line reaches it.
      const list = root.current.querySelector(".timeline");
      const fill = root.current.querySelector(".timeline__fill");
      if (list && fill) {
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          { scaleY: 1, ease: "none", transformOrigin: "top center", scrollTrigger: { trigger: list, start: "top 65%", end: "bottom 60%", scrub: true } }
        );
        gsap.utils.toArray<HTMLElement>(".timeline__item", list).forEach((item) => {
          gsap.from(item, {
            autoAlpha: 0.25,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: { trigger: item, start: "top 70%", toggleActions: "play none none reverse" },
          });
        });
      }
    },
    { scope: root }
  );

  return (
    <div ref={root}>
      {/* ---------- Intro ---------- */}
      <section className="about-hero">
        <div className="about-hero__copy">
          <Reveal as="h1" className="about-hero__title display" waitReady>
            Hello, I&apos;m {founder.name}.
          </Reveal>
          <p className="about-hero__lede">
            Founder of DevDynamo, a web and software studio in {company.location}. I design and build websites, web apps
            and software for startups, working with you from the first call to launch day.
          </p>

          <div className="about-hero__cta">
            <NavLink href="#contact" className="btn btn--solid">
              Start a project
            </NavLink>
            <a className="link-line" href={founder.portfolio} target="_blank" rel="noopener noreferrer">
              View portfolio
            </a>
          </div>

          <p className="status about-hero__status">
            <i aria-hidden="true" />
            Available for new projects
          </p>

          <ul className="about-hero__facts">
            <li>
              <span>Based in</span>
              {company.location}, working worldwide
            </li>
            <li>
              <span>Studio since</span>
              {company.since}
            </li>
          </ul>
        </div>

        <figure className="about-hero__figure">
          <div className="about-portrait">
            <Image src={founder.photo} alt={`${founder.name}, founder of DevDynamo`} fill sizes="(min-width: 900px) 34vw, 90vw" priority />
          </div>
          <figcaption>
            <strong>{founder.name}</strong>
            <span>{founder.role} at DevDynamo</span>
          </figcaption>
        </figure>
      </section>

      {/* ---------- Story ---------- */}
      <section className="about-story">
        <Reveal as="h2" className="about-story__title display">
          Why DevDynamo exists.
        </Reveal>
        <div className="about-story__body">
          {story.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <Reveal as="p" mode="scrub" className="about-story__mission">
          {mission}
        </Reveal>
      </section>

      {/* ---------- Founder details ---------- */}
      <section className="about-founder">
        <Reveal as="h2" className="about-founder__title display">
          The founder.
        </Reveal>
        <dl className="about-founder__list">
          <div>
            <dt>Name</dt>
            <dd>{founder.name}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{founder.role}</dd>
          </div>
          <div>
            <dt>Focus</dt>
            <dd>{founder.bio}</dd>
          </div>
          <div>
            <dt>Skills</dt>
            <dd>{founder.skills}</dd>
          </div>
          <div>
            <dt>Elsewhere</dt>
            <dd className="about-founder__links">
              <a href={founder.portfolio} target="_blank" rel="noopener noreferrer">
                Portfolio
              </a>
              <a href={contact.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a href={`mailto:${contact.email}`}>Email</a>
            </dd>
          </div>
        </dl>
      </section>

      {/* ---------- Values ---------- */}
      <section className="about-values">
        <Reveal as="h2" className="about-values__title display">
          What we care about.
        </Reveal>
        <ul>
          {pillars.map((p, i) => (
            <li className="avalue" key={p.title}>
              <span className="avalue__n">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="avalue__t display">{p.title}</h3>
              <p className="avalue__d">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Timeline ---------- */}
      <section className="about-timeline">
        <Reveal as="h2" className="about-timeline__title display">
          Our timeline.
        </Reveal>
        <ol className="timeline">
          <span className="timeline__rail" aria-hidden="true">
            <span className="timeline__fill" />
          </span>
          {timeline.map((t) => (
            <li className="timeline__item" key={t.year}>
              <span className="timeline__year display">{t.year}</span>
              <div>
                <h3 className="timeline__t">{t.title}</h3>
                <p>{t.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <Stack />

      {/* ---------- Team link ---------- */}
      <section className="about-teamlink">
        <Link href="/team" className="about-teamlink__a">
          <span className="display">Meet the team</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </section>
    </div>
  );
}
