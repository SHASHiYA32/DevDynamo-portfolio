"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/src/components/Logo";
import ThemeToggle from "@/src/components/ThemeToggle";
import NavLink from "@/src/components/NavLink";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/src/lib/gsap";
import { scrollToTop } from "@/src/lib/scroll";

const links = [
  { href: "#services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/team", label: "Team" },
];

export default function Header() {
  const ref = useRef<HTMLElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const playing = useRef(false);
  const pathname = usePathname();

  // Hide on scroll down, return on scroll up, get a soft backdrop once off the top.
  useGSAP(
    () => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const el = ref.current;
          if (!el) return;
          const y = self.scroll();
          el.dataset.solid = String(y > 40);
          el.dataset.hidden = String(y > 240 && self.direction === 1);
        },
      });
    },
    { scope: ref }
  );

  // Logo hover: the mark redraws itself stroke by stroke, spins in with a springy settle, and the word nudges.
  const playLogo = () => {
    const el = brandRef.current;
    if (!el || playing.current || prefersReducedMotion()) return;
    const mark = el.querySelector("svg");
    const strokes = el.querySelectorAll("[data-draw]");
    const word = el.querySelector("span");
    if (!mark || !strokes.length) return;
    playing.current = true;

    gsap.fromTo(
      strokes,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        duration: 0.9,
        ease: "power2.inOut",
        stagger: { each: 0.014, from: "center" },
        clearProps: "strokeDasharray,strokeDashoffset",
        onComplete: () => {
          playing.current = false;
        },
      }
    );
    gsap.fromTo(mark, { rotation: -16, scale: 0.86 }, { rotation: 0, scale: 1, duration: 1.2, ease: "elastic.out(1, 0.45)" });
    if (word) gsap.fromTo(word, { x: -4 }, { x: 0, duration: 0.8, ease: "expo.out" });
  };

  const brand = (
    <>
      <Logo />
      <span>DevDynamo</span>
    </>
  );

  return (
    <header className="header" ref={ref}>
      <div className="header__bar">
        {pathname === "/" ? (
          <a
            ref={brandRef}
            href="#top"
            className="brand"
            aria-label="DevDynamo, back to top"
            onPointerEnter={playLogo}
            onFocus={playLogo}
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
          >
            {brand}
          </a>
        ) : (
          <Link ref={brandRef} href="/" className="brand" aria-label="DevDynamo, home" onPointerEnter={playLogo} onFocus={playLogo}>
            {brand}
          </Link>
        )}

        <nav className="nav" aria-label="Main">
          <div className="nav__links">
            {links.map((l) => (
              <NavLink key={l.href} href={l.href}>
                {l.label}
              </NavLink>
            ))}
          </div>
          <ThemeToggle />
          {/* Desktop: pushes the page back and opens the contact panel (see ContactPanel) */}
          <button
            type="button"
            className="btn btn--solid btn--sm"
            aria-controls="contact-panel"
            onClick={() => window.dispatchEvent(new Event("dd:contact-open"))}
          >
            Contact
          </button>

          {/* Phones: opens the push-back menu (see MobileMenu) */}
          <button
            type="button"
            className="burger"
            aria-label="Open menu"
            aria-controls="mobile-menu"
            onClick={() => window.dispatchEvent(new Event("dd:menu-open"))}
          >
            <span />
            <span />
          </button>
        </nav>
      </div>
    </header>
  );
}
