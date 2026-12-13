"use client";

import { useEffect, useRef } from "react";
import Logo from "@/src/components/Logo";
import AsciiWordmark from "@/src/components/AsciiWordmark";
import { contact, founder } from "@/src/lib/content";
import { ScrollTrigger } from "@/src/lib/gsap";
import { scrollToId, scrollToTop } from "@/src/lib/scroll";

const studio = [
  { href: "#services", label: "Services" },
  { href: "#work", label: "Work" },
  { href: "#team", label: "Team" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

export default function Footer() {
  const ref = useRef<HTMLElement>(null);

  // Reveal effect: the footer is pinned to the bottom of the screen *behind* the page, and the page
  // scrolls up off it. That only works if the footer fits on screen, so on short or narrow screens
  // we fall back to a normal footer.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const html = document.documentElement;
    let was = false;

    const apply = () => {
      const h = el.offsetHeight;
      const can = window.innerWidth >= 900 && h <= window.innerHeight;
      html.style.setProperty("--footer-h", `${h}px`);
      html.classList.toggle("footer-reveal", can);
      if (can !== was) {
        was = can;
        ScrollTrigger.refresh();
      }
    };

    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    window.addEventListener("resize", apply);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", apply);
      html.classList.remove("footer-reveal");
    };
  }, []);

  return (
    <footer className="footer" ref={ref}>
      <div className="footer__top">
        <div className="footer__brand">
          <span className="brand">
            <Logo />
            <span>DevDynamo</span>
          </span>
          <p>Websites, web apps and software for startups. Based in Sri Lanka.</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="footer__h">Studio</h2>
          <ul>
            {studio.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId(l.href);
                  }}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="footer__h">Elsewhere</h2>
          <ul>
            <li>
              <a href={contact.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={founder.portfolio} target="_blank" rel="noopener noreferrer">
                Portfolio
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="footer__h">Contact</h2>
          <ul>
            <li>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
            <li>
              <a href={`tel:${contact.phone}`}>{contact.phone}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bar">
        <span>© 2026 DevDynamo</span>
        <button type="button" onClick={scrollToTop}>
          Back to top
        </button>
      </div>

      <AsciiWordmark text="devdynamo" variant="dots" />
    </footer>
  );
}
