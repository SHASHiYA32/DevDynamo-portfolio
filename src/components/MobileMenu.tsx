"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import type Lenis from "lenis";
import ThemeToggle from "@/src/components/ThemeToggle";
import ContactPanel from "@/src/components/ContactPanel";
import { contact } from "@/src/lib/content";
import { gsap, prefersReducedMotion } from "@/src/lib/gsap";
import { scrollToId, scrollToTop } from "@/src/lib/scroll";
import "./menu.css";

const items = [
  { href: "/", label: "Home" },
  { href: "#services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/team", label: "Team" },
  { href: "#contact", label: "Contact" },
];

type LenisWindow = Window & { __lenis?: Lenis };

/**
 * Phones only. Tapping the hamburger pins the page, shrinks it and pushes it back and to the left,
 * and the menu items appear on the right. Tap the page strip, the X, or press Esc to bring it back.
 */
export default function MobileMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const menu = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const m = menu.current;
    const shell = document.getElementById("shell");
    const spacer = document.getElementById("scroll-spacer");
    if (!m || !shell || !spacer) return;

    const html = document.documentElement;
    const mq = window.matchMedia("(max-width: 759px)");
    const lenis = () => (window as LenisWindow).__lenis;
    const links = m.querySelectorAll(".mmenu__item");
    const foot = m.querySelector(".mmenu__foot");

    let isOpen = false;
    let busy = false;
    let y = 0;

    const onShellClick = (e: Event) => {
      // Tapping the sliver of page that's still showing closes the menu instead of following a link.
      e.preventDefault();
      e.stopPropagation();
      close();
    };

    const navigate = (href: string) => {
      const path = window.location.pathname;
      if (href === "/") {
        if (path === "/") scrollToTop();
        else router.push("/");
      } else if (href.startsWith("#")) {
        if (document.querySelector(href)) scrollToId(href);
        else router.push(`/${href}`);
      } else {
        router.push(href);
      }
    };

    function open() {
      if (isOpen || busy || !mq.matches) return;
      isOpen = true;
      busy = true;

      // Freeze the page exactly where it is: keep the document height, pin the shell, and slide the page up inside it.
      y = window.scrollY;
      const height = html.scrollHeight;
      lenis()?.stop();
      spacer!.style.display = "block";
      spacer!.style.height = `${height}px`;
      shell!.style.setProperty("--sy", `${y}px`);
      shell!.classList.add("is-pushed");
      html.classList.add("menu-open");
      m!.hidden = false;
      shell!.addEventListener("click", onShellClick, true);

      if (prefersReducedMotion()) {
        gsap.set(shell, { xPercent: -58, scale: 0.78, borderRadius: 28 });
        shell!.style.setProperty("--dim", "1");
        busy = false;
      } else {
        gsap
          .timeline({ onComplete: () => (busy = false) })
          .to(
            shell,
            { xPercent: -58, scale: 0.78, rotationY: 12, transformPerspective: 1400, borderRadius: 28, "--dim": 1, duration: 0.9, ease: "expo.inOut" },
            0
          )
          .fromTo(links, { x: 56, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.8, ease: "expo.out", stagger: 0.06 }, 0.25)
          .fromTo(foot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.65);
      }
      closeBtn.current?.focus({ preventScroll: true });
    }

    function close(after?: () => void, instant = false) {
      if (!isOpen || busy) return;
      busy = true;
      shell!.removeEventListener("click", onShellClick, true);

      const done = () => {
        gsap.set(shell, { clearProps: "transform,borderRadius" });
        shell!.style.removeProperty("--dim");
        shell!.style.removeProperty("--sy");
        shell!.classList.remove("is-pushed");
        spacer!.style.display = "none";
        spacer!.style.height = "0";
        html.classList.remove("menu-open");
        m!.hidden = true;
        gsap.set([links, foot], { clearProps: "all" });

        const l = lenis();
        if (l) {
          l.scrollTo(y, { immediate: true, force: true });
          l.start();
        } else {
          window.scrollTo(0, y);
        }
        isOpen = false;
        busy = false;
        after?.();
      };

      if (instant || prefersReducedMotion()) {
        done();
        return;
      }
      gsap
        .timeline({ onComplete: done })
        .to(links, { x: 40, autoAlpha: 0, duration: 0.3, ease: "power2.in", stagger: { each: 0.03, from: "end" } }, 0)
        .to(foot, { autoAlpha: 0, duration: 0.2 }, 0)
        .to(shell, { xPercent: 0, scale: 1, rotationY: 0, borderRadius: 0, "--dim": 0, duration: 0.8, ease: "expo.inOut" }, 0.05);
    }

    const onMenuClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-nav]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      const href = a.dataset.nav ?? "/";
      close(() => navigate(href));
    };
    const onClose = () => close();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onResize = () => {
      if (!mq.matches && isOpen) {
        busy = false;
        close(undefined, true);
      }
    };

    window.addEventListener("dd:menu-open", open);
    window.addEventListener("keydown", onKey);
    m.addEventListener("click", onMenuClick);
    closeBtn.current?.addEventListener("click", onClose);
    mq.addEventListener("change", onResize);

    return () => {
      window.removeEventListener("dd:menu-open", open);
      window.removeEventListener("keydown", onKey);
      m.removeEventListener("click", onMenuClick);
      closeBtn.current?.removeEventListener("click", onClose);
      mq.removeEventListener("change", onResize);
      shell.removeEventListener("click", onShellClick, true);
      if (isOpen) {
        busy = false;
        close(undefined, true);
      }
    };
  }, [router]);

  return (
    <>
    <div id="mobile-menu" className="mmenu" ref={menu} hidden role="dialog" aria-modal="true" aria-label="Menu">
      <button type="button" className="mmenu__close" ref={closeBtn} aria-label="Close menu">
        <span />
        <span />
      </button>

      <nav aria-label="Mobile">
        <ul className="mmenu__list">
          {items.map((it) => (
            <li key={it.href}>
              <a
                className="mmenu__item"
                href={it.href.startsWith("#") ? `/${it.href}` : it.href}
                data-nav={it.href}
                aria-current={it.href === pathname ? "page" : undefined}
              >
                {it.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mmenu__foot">
        <ThemeToggle />
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </div>
    </div>

    {/* Desktop contact panel: opened by the header's Contact button */}
    <ContactPanel />
    </>
  );
}
