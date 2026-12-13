"use client";

import { useRef } from "react";
import Image from "next/image";
import Reveal from "../Reveal";
import { team, type Member } from "@/src/lib/about";
import { gsap, useGSAP, prefersReducedMotion } from "@/src/lib/gsap";
import "./about.css";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

function Photo({ m, sizes }: { m: Member; sizes: string }) {
  return (
    <>
      {m.photo ? (
        <Image src={m.photo} alt={`Portrait of ${m.name}`} fill sizes={sizes} />
      ) : (
        <span className="tcard__initials" aria-hidden="true">
          {initials(m.name)}
        </span>
      )}
    </>
  );
}

function Links({ m }: { m: Member }) {
  if (!m.links?.length) return null;
  return (
    <p className="tcard__links">
      {m.links.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">
          {l.label}
        </a>
      ))}
    </p>
  );
}

function Card({ m }: { m: Member }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      gsap.from(ref.current, {
        y: 48,
        autoAlpha: 0,
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
      });
    },
    { scope: ref }
  );

  return (
    <article className="tcard" ref={ref}>
      <div className="tcard__photo">
        <Photo m={m} sizes="(min-width: 900px) 30vw, 90vw" />
      </div>
      <h3 className="tcard__name display">{m.name}</h3>
      <p className="tcard__role">{m.role}</p>
      <p className="tcard__does">{m.does}</p>
      <p className="tcard__focus">{m.focus.join(", ")}</p>
      <Links m={m} />
    </article>
  );
}

export default function TeamPage() {
  const [lead, ...others] = team;

  return (
    <section className="tpage">
      <div className="tpage__head">
        <Reveal as="h1" className="tpage__title display" waitReady>
          Team
        </Reveal>
        <p className="tpage__lede">The people behind DevDynamo, and what each of them does.</p>
      </div>

      {lead && (
        <article className="tfeature">
          <div className="tfeature__photo">
            <Photo m={lead} sizes="(min-width: 900px) 34vw, 90vw" />
          </div>
          <div className="tfeature__info">
            <Reveal as="h2" className="tfeature__name display">
              {lead.name}
            </Reveal>
            <p className="tcard__role">{lead.role}</p>
            <p className="tfeature__does">{lead.does}</p>
            <p className="tcard__focus">{lead.focus.join(", ")}</p>
            <Links m={lead} />
          </div>
        </article>
      )}

      {others.length > 0 ? (
        <div className="tgrid">
          {others.map((m) => (
            <Card key={m.name} m={m} />
          ))}
        </div>
      ) : (
        <p className="tpage__note">More teammates will appear here as the team grows.</p>
      )}
    </section>
  );
}
