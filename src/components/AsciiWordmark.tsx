"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/src/lib/gsap";

/**
 * Giant wordmark made of dots (or binary/code glyphs, or squares).
 * Dots near the cursor swell, push away and take the brand gradient.
 * With no pointer around (touch, idle) a soft light sweeps across by itself.
 *
 * variant: "dots" (default) | "ascii" (0/1 that flickers into code glyphs) | "squares"
 */
type Variant = "dots" | "ascii" | "squares";
type Props = { text?: string; variant?: Variant };

type Dot = { x: number; y: number; k: number; seed: number };
type Hot = { x: number; y: number; s: number; k: number; d: Dot };
type RGB = [number, number, number];
type SpacedContext = CanvasRenderingContext2D & { letterSpacing?: string };

const GLYPHS = "<>/{}[]#*+=~";
const TAU = Math.PI * 2;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function hex(v: string): RGB {
  let h = v.trim().replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const css = (c: RGB) =>
  `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;

export default function AsciiWordmark({
  text = "devdynamo",
  variant = "dots",
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = host.current;
    const cv = canvas.current;
    if (!wrap || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = prefersReducedMotion();
    let W = 0;
    let H = 0;
    let cell = 8;
    let radius = 120;
    let flick = 0;
    let dots: Dot[] = [];
    let fg: RGB = [255, 255, 255];
    let ca: RGB = [91, 123, 255];
    let cb: RGB = [162, 123, 255];
    const reveal = { v: reduce ? 1 : 0 };
    const ptr = { x: -9999, y: -9999, last: -1e9 };
    const hot: Hot[] = [];
    let raf = 0;
    let revealed = false;
    let buildFrame = 0;

    function readTheme() {
      const root = getComputedStyle(document.documentElement);
      const own = (wrap ? getComputedStyle(wrap).color : "").match(/[\d.]+/g);
      if (own && own.length >= 3)
        fg = [Number(own[0]), Number(own[1]), Number(own[2])];
      ca = hex(root.getPropertyValue("--blue"));
      cb = hex(root.getPropertyValue("--purple"));
      if (reduce) frame(0);
    }

    function setFont(
      c: CanvasRenderingContext2D,
      size: number,
      family: string,
    ) {
      c.font = `700 ${size}px ${family}`;
      const s = c as SpacedContext;
      if ("letterSpacing" in s) s.letterSpacing = `${-0.04 * size}px`;
    }

    function build() {
      if (!ctx || !cv || !wrap) return;
      const w = wrap.clientWidth;
      if (!w) return;
      W = w;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cell = Math.max(4, Math.round(W / 150));
      radius = Math.max(70, Math.min(W * 0.11, 180));

      const family = getComputedStyle(cv).fontFamily;
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) return;

      // Size the type so the ink spans the full width exactly.
      setFont(probe, 200, family);
      const m0 = probe.measureText(text);
      const size =
        (200 * W) / (m0.actualBoundingBoxLeft + m0.actualBoundingBoxRight);
      setFont(probe, size, family);
      const m = probe.measureText(text);
      const asc = m.actualBoundingBoxAscent;
      const desc = m.actualBoundingBoxDescent;

      H = Math.ceil(asc + desc + cell * 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Draw the word once, then sample it into a grid.
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      setFont(o, size, family);
      o.textBaseline = "alphabetic";
      o.fillStyle = "#000";
      o.fillText(text, m.actualBoundingBoxLeft, cell + asc);
      const img = o.getImageData(0, 0, W, H).data;

      dots = [];
      let i = 0;
      for (let y = cell / 2; y < H; y += cell) {
        for (let x = cell / 2; x < W; x += cell) {
          const a = img[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
          if (a > 120) dots.push({ x, y, k: 0, seed: (i * 2654435761) % 997 });
          i++;
        }
      }
      if (reduce) frame(0);
    }

    function shape(
      x: number,
      y: number,
      s: number,
      d: Dot,
      k: number,
      own: boolean,
    ) {
      if (!ctx) return;
      if (variant === "dots") {
        const r = cell * 0.41 * s;
        if (own) ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
        if (own) ctx.fill();
      } else if (variant === "squares") {
        const h = cell * 0.4 * s;
        ctx.fillRect(x - h, y - h, h * 2, h * 2);
      } else {
        const ch =
          k > 0.05
            ? GLYPHS[Math.floor(d.seed + flick) % GLYPHS.length]
            : d.seed % 2
              ? "1"
              : "0";
        ctx.fillText(ch, x, y);
      }
    }

    function frame(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);

      let px = ptr.x;
      let py = ptr.y;
      if (!reduce && performance.now() - ptr.last > 2500) {
        px = W * (0.5 + 0.42 * Math.sin(t * 0.00035));
        py = H * (0.5 + 0.3 * Math.sin(t * 0.0007 + 1));
      }
      flick = Math.floor(t / 90);

      if (variant === "ascii") {
        ctx.font = `600 ${cell * 1.3}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
      }
      ctx.fillStyle = css(fg);
      if (variant === "dots") ctx.beginPath();
      hot.length = 0;

      for (const d of dots) {
        const appear = clamp01(reveal.v * 1.6 - (d.x / W) * 0.6);
        if (appear <= 0) continue;

        const dx = d.x - px;
        const dy = d.y - py;
        const dist = Math.hypot(dx, dy);
        let inf = clamp01(1 - dist / radius);
        inf = inf * inf * (3 - 2 * inf);
        d.k += (inf - d.k) * 0.14;
        const k = d.k;

        const push = (k * cell * 2.6) / (dist || 1);
        const x = d.x + dx * push;
        const y = d.y + dy * push;
        const s = appear * (1 + k * 0.9);

        if (k > 0.05) hot.push({ x, y, s, k, d });
        else shape(x, y, s, d, k, false);
      }
      if (variant === "dots") ctx.fill();

      for (const h of hot) {
        ctx.fillStyle = css(
          mix(fg, mix(ca, cb, h.d.x / W), clamp01(h.k * 1.7)),
        );
        shape(h.x, h.y, h.s, h.d, h.k, true);
      }
    }

    function tick(t: number) {
      frame(t);
      raf = requestAnimationFrame(tick);
    }

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.last = performance.now();
    };

    // How much of the wordmark is actually on screen. The footer can sit fixed *behind* the page,
    // so "in the viewport" is not enough: the part above the page's bottom edge is still covered.
    const visibleAmount = () => {
      const r = wrap.getBoundingClientRect();
      const main = document.getElementById("main");
      const covered = main ? main.getBoundingClientRect().bottom : -Infinity;
      const top = Math.max(r.top, covered, 0);
      const bottom = Math.min(r.bottom, window.innerHeight);
      return Math.max(0, bottom - top) / Math.max(1, r.height);
    };

    const check = () => {
      const v = visibleAmount();
      if (v > 0.15) {
        if (!revealed) {
          revealed = true;
          if (!reduce)
            gsap.to(reveal, { v: 1, duration: 2.4, ease: "power2.inOut" });
        }
        if (!reduce && !raf) raf = requestAnimationFrame(tick);
      } else if (v <= 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(buildFrame);
      buildFrame = requestAnimationFrame(build);
    });

    const themeObserver = new MutationObserver(readTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    readTheme();
    const family = getComputedStyle(cv).fontFamily;
    const start = () => {
      build();
      ro.observe(wrap);
      window.addEventListener("scroll", check, { passive: true });
      window.addEventListener("resize", check);
      check();
      if (!reduce)
        window.addEventListener("pointermove", onMove, { passive: true });
    };
    // Wait for the display font so the sampled shape uses the real letterforms.
    document.fonts.load(`700 100px ${family}`).then(start, start);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(buildFrame);
      gsap.killTweensOf(reveal);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      ro.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [text, variant]);

  return (
    <div className="ascii" ref={host}>
      <canvas ref={canvas} role="img" aria-label={text} />
    </div>
  );
}
