"use client";

import { useRef } from "react";
import Logo from "@/src/components/Logo";
import ThemeToggle from "@/src/components/ThemeToggle";
import { ScrollTrigger, useGSAP } from "@/src/lib/gsap";
import { scrollToId, scrollToTop } from "@/src/lib/scroll";

const links = [
  { href: "#services", label: "Services" },
  { href: "#work", label: "Work" },
  { href: "#team", label: "Team" },
];

export default function Header() {
  const ref = useRef<HTMLElement>(null);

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

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    scrollToId(href);
  };

  return (
    <header className="header" ref={ref}>
      <div className="header__bar">
        <a
          href="#top"
          className="brand"
          aria-label="DevDynamo, back to top"
          onClick={(e) => {
            e.preventDefault();
            scrollToTop();
          }}
        >
          <Logo />
          <span>DevDynamo</span>
        </a>

        <nav className="nav" aria-label="Main">
          <div className="nav__links">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>
                {l.label}
              </a>
            ))}
          </div>
          <ThemeToggle />
          <a href="#contact" className="btn btn--solid btn--sm" onClick={(e) => go(e, "#contact")}>
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}
