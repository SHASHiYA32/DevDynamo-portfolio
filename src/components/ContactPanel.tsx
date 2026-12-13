"use client";

import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import Icon from "@/src/components/Icons";
import { contact } from "@/src/lib/content";
import { socials, whatsapp } from "@/src/lib/socials";
import { gsap, prefersReducedMotion } from "@/src/lib/gsap";
import "./contact-panel.css";

type LenisWindow = Window & { __lenis?: Lenis };
type Status = "idle" | "sending" | "sent" | "error";

/**
 * Desktop: the header's Contact button pushes the whole page back and to the left and
 * opens this panel on the right (links, socials and a small email form).
 */
export default function ContactPanel() {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const p = panel.current;
    const shell = document.getElementById("shell");
    const spacer = document.getElementById("scroll-spacer");
    if (!p || !shell || !spacer) return;

    const html = document.documentElement;
    const mq = window.matchMedia("(min-width: 760px)");
    const lenis = () => (window as LenisWindow).__lenis;
    const rows = p.querySelectorAll(".cpanel__r");

    let isOpen = false;
    let busy = false;
    let y = 0;

    const onShellClick = (e: Event) => {
      // Tapping the strip of page that's still showing closes the panel instead of following a link.
      e.preventDefault();
      e.stopPropagation();
      close();
    };

    function open() {
      if (isOpen || busy || !mq.matches || html.classList.contains("menu-open")) return;
      isOpen = true;
      busy = true;
      setStatus("idle");
      setError("");

      // Freeze the page where it is, then push it back.
      y = window.scrollY;
      const height = html.scrollHeight;
      lenis()?.stop();
      spacer!.style.display = "block";
      spacer!.style.height = `${height}px`;
      shell!.style.setProperty("--sy", `${y}px`);
      shell!.classList.add("is-pushed");
      html.classList.add("menu-open");
      p!.hidden = false;
      p!.scrollTop = 0;
      shell!.addEventListener("click", onShellClick, true);

      if (prefersReducedMotion()) {
        gsap.set(shell, { xPercent: -33, scale: 0.78, borderRadius: 28 });
        shell!.style.setProperty("--dim", "1");
        busy = false;
      } else {
        gsap
          .timeline({ onComplete: () => (busy = false) })
          .to(
            shell,
            { xPercent: -33, scale: 0.78, rotationY: 6, transformPerspective: 1600, borderRadius: 28, "--dim": 1, duration: 1, ease: "expo.inOut" },
            0
          )
          .fromTo(rows, { x: 48, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.07 }, 0.3);
      }
      closeBtn.current?.focus({ preventScroll: true });
    }

    function close(instant = false) {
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
        p!.hidden = true;
        gsap.set(rows, { clearProps: "all" });

        const l = lenis();
        if (l) {
          l.scrollTo(y, { immediate: true, force: true });
          l.start();
        } else {
          window.scrollTo(0, y);
        }
        isOpen = false;
        busy = false;
      };

      if (instant || prefersReducedMotion()) {
        done();
        return;
      }
      gsap
        .timeline({ onComplete: done })
        .to(rows, { x: 36, autoAlpha: 0, duration: 0.3, ease: "power2.in", stagger: { each: 0.025, from: "end" } }, 0)
        .to(shell, { xPercent: 0, scale: 1, rotationY: 0, borderRadius: 0, "--dim": 0, duration: 0.85, ease: "expo.inOut" }, 0.05);
    }

    const onClose = () => close();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onSize = () => {
      if (!mq.matches && isOpen) {
        busy = false;
        close(true);
      }
    };

    window.addEventListener("dd:contact-open", open);
    window.addEventListener("keydown", onKey);
    closeBtn.current?.addEventListener("click", onClose);
    mq.addEventListener("change", onSize);

    return () => {
      window.removeEventListener("dd:contact-open", open);
      window.removeEventListener("keydown", onKey);
      closeBtn.current?.removeEventListener("click", onClose);
      mq.removeEventListener("change", onSize);
      shell.removeEventListener("click", onShellClick, true);
      if (isOpen) {
        busy = false;
        close(true);
      }
    };
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      form.reset();
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  const shown = socials.filter((s) => s.url);

  return (
    <div id="contact-panel" className="cpanel" ref={panel} hidden role="dialog" aria-modal="true" aria-labelledby="cpanel-title">
      <button type="button" className="cpanel__close" ref={closeBtn} aria-label="Close contact panel">
        <span />
        <span />
      </button>

      <div className="cpanel__inner">
        <h2 id="cpanel-title" className="cpanel__title display cpanel__r">
          Let&apos;s talk.
        </h2>
        <p className="cpanel__lede cpanel__r">Tell us about your project and we&apos;ll get back to you.</p>

        <ul className="cpanel__links">
          <li className="cpanel__r">
            <a href={`mailto:${contact.email}`}>
              <Icon name="mail" />
              <span>
                <small>Email</small>
                {contact.email}
              </span>
            </a>
          </li>
          <li className="cpanel__r">
            <a href={`tel:${contact.phone}`}>
              <Icon name="phone" />
              <span>
                <small>Call</small>
                {contact.phone}
              </span>
            </a>
          </li>
          <li className="cpanel__r">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" />
              <span>
                <small>WhatsApp</small>
                Chat with us
              </span>
            </a>
          </li>
        </ul>

        {shown.length > 0 && (
          <ul className="cpanel__social cpanel__r" aria-label="Social media">
            {shown.map((s) => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                  <Icon name={s.icon} />
                </a>
              </li>
            ))}
          </ul>
        )}

        <form className="cpanel__form cpanel__r" onSubmit={onSubmit}>
          <div className="cpanel__row">
            <label className="cfield">
              <span>Name</span>
              <input name="name" type="text" autoComplete="name" required maxLength={100} />
            </label>
            <label className="cfield">
              <span>Email</span>
              <input name="email" type="email" autoComplete="email" required maxLength={200} />
            </label>
          </div>
          <label className="cfield">
            <span>Message</span>
            <textarea name="message" rows={4} required maxLength={5000} />
          </label>

          {/* Honeypot: hidden from people, bots fill it in. */}
          <input className="cpanel__hp" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />

          <div className="cpanel__send">
            <button type="submit" className="btn btn--solid" disabled={status === "sending"}>
              {status === "sending" ? "Sending..." : "Send message"}
            </button>
            <p className="cpanel__status" role="status" aria-live="polite">
              {status === "sent" && "Thanks! Your message is on its way."}
              {status === "error" && (
                <>
                  {error} <a href={`mailto:${contact.email}`}>Email us directly</a>.
                </>
              )}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
