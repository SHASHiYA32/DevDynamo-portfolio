"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/src/components/Logo";
import ThemeToggle from "@/src/components/ThemeToggle";
import NavLink from "@/src/components/NavLink";
import { ScrollTrigger, useGSAP } from "@/src/lib/gsap";
import { scrollToTop } from "@/src/lib/scroll";

const links = [
  { href: "#services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "#team", label: "Team" },
];

export default function Header() {
  const ref = useRef<HTMLElement>(null);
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
            href="#top"
            className="brand"
            aria-label="DevDynamo, back to top"
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
          >
            {brand}
          </a>
        ) : (
          <Link href="/" className="brand" aria-label="DevDynamo, home">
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
          <NavLink href="#contact" className="btn btn--solid btn--sm">
            Contact
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
