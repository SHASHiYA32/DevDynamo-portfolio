"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/src/lib/gsap";
import { services } from "@/src/lib/content";

type Pt = [number, number];
type Pop = { pop: SVGGElement | null; at: number; shown: boolean };
type Piece = {
  path: SVGPathElement;
  dot: SVGCircleElement;
  L: number;
  v: number[]; // running max of the coordinate the piece is looked up by (y for vertical, x for the sideways one)
  l: number[];
  proxy: { len: number };
  ease: (n: number) => void;
};

const SAMPLES = 240;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * One gradient line that draws itself as you scroll:
 *   down the left margin through the services  ->  sideways through the pinned Process steps
 *   ->  down the right margin  ->  swoops across the gaps  ->  ends at the ring the founder's badge hangs from.
 * Desktop only (it needs the margins); phones and tablets skip it.
 */
export default function Journey({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const grad = useRef<SVGLinearGradientElement>(null);
  const pathA = useRef<SVGPathElement>(null);
  const pathB = useRef<SVGPathElement>(null);
  const dotA = useRef<SVGCircleElement>(null);
  const dotB = useRef<SVGCircleElement>(null);
  const pops = useRef<(SVGGElement | null)[]>([]);
  const places = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const el = root.current;
    const svgEl = svg.current;
    const g = grad.current;
    if (!el || !svgEl || !g) return;

    const mqV = window.matchMedia("(min-width: 1100px)");
    const mqH = window.matchMedia(
      "(min-width: 1100px) and (prefers-reduced-motion: no-preference)",
    );
    const reduce = prefersReducedMotion();
    const q = <T extends Element>(s: string) => el.querySelector<T>(s);

    const apply = (pc: Piece, len: number) => {
      pc.path.style.strokeDashoffset = String(pc.L - len);
      const showing = pc.L > 0 && len > 2;
      pc.path.style.opacity = showing ? "1" : "0";
      if (showing && len < pc.L - 1) {
        const pt = pc.path.getPointAtLength(len);
        pc.dot.setAttribute("cx", String(pt.x));
        pc.dot.setAttribute("cy", String(pt.y));
        pc.dot.style.opacity = "1";
      } else {
        pc.dot.style.opacity = "0";
      }
    };

    const mk = (
      path: SVGPathElement | null,
      dot: SVGCircleElement | null,
    ): Piece | null => {
      if (!path || !dot) return null;
      const pc: Piece = {
        path,
        dot,
        L: 0,
        v: [],
        l: [],
        proxy: { len: 0 },
        ease: () => {},
      };
      pc.ease = gsap.quickTo(pc.proxy, "len", {
        duration: 0.6,
        ease: "power3.out",
        onUpdate: () => apply(pc, pc.proxy.len),
      });
      return pc;
    };

    const A = mk(pathA.current, dotA.current);
    const B = mk(pathB.current, dotB.current);
    const H = mk(
      q<SVGPathElement>(".process__path"),
      q<SVGCircleElement>(".process__head"),
    );
    const hSvg = q<SVGSVGElement>(".process__line");
    const hGrad = q<SVGLinearGradientElement>("#process-grad");
    if (!A || !B) return;

    const smooth = (pts: Pt[], ax: 0 | 1) => {
      let d = `M${pts[0][0]},${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] ?? pts[i];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2] ?? p2;
        const c1: Pt = [
          p1[0] + (p2[0] - p0[0]) / 6,
          p1[1] + (p2[1] - p0[1]) / 6,
        ];
        const c2: Pt = [
          p2[0] - (p3[0] - p1[0]) / 6,
          p2[1] - (p3[1] - p1[1]) / 6,
        ];
        // Keep control points inside the segment along the travel axis so the line never doubles back.
        c1[ax] = clamp(c1[ax], p1[ax], p2[ax]);
        c2[ax] = clamp(c2[ax], p1[ax], p2[ax]);
        d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
      }
      return d;
    };

    const load = (pc: Piece, d: string, ax: 0 | 1) => {
      pc.path.setAttribute("d", d);
      pc.v = [];
      pc.l = [];
      if (!d) {
        pc.L = 0;
        apply(pc, 0);
        return;
      }
      pc.L = pc.path.getTotalLength();
      pc.path.style.strokeDasharray = String(pc.L);
      let m = -Infinity;
      for (let i = 0; i <= SAMPLES; i++) {
        const len = (pc.L * i) / SAMPLES;
        const pt = pc.path.getPointAtLength(len);
        m = Math.max(m, ax === 0 ? pt.x : pt.y);
        pc.v.push(m);
        pc.l.push(len);
      }
    };

    const lenAt = (pc: Piece, val: number) => {
      if (!pc.L) return 0;
      if (val <= pc.v[0]) return 0;
      if (val >= pc.v[SAMPLES]) return pc.L;
      let lo = 0;
      let hi = SAMPLES;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (pc.v[m] < val) lo = m;
        else hi = m;
      }
      const t = (val - pc.v[lo]) / Math.max(1e-6, pc.v[hi] - pc.v[lo]);
      return pc.l[lo] + (pc.l[hi] - pc.l[lo]) * t;
    };

    const offsetIn = (node: HTMLElement) => {
      let x = 0;
      let y = 0;
      let cur: HTMLElement | null = node;
      while (cur && cur !== el) {
        x += cur.offsetLeft;
        y += cur.offsetTop;
        cur = cur.offsetParent as HTMLElement | null;
      }
      return { x, y };
    };

    const pop = (n: Pop, should: boolean) => {
      if (should === n.shown || !n.pop) return;
      n.shown = should;
      gsap.to(n.pop, {
        scale: should ? 1 : 0,
        duration: 0.6,
        ease: should ? "back.out(2.2)" : "power2.in",
        overwrite: true,
      });
    };

    let rootTop = 0;
    let svcNodes: Pop[] = [];
    let stepNodes: Pop[] = [];
    const side = {
      on: false,
      track: null as HTMLElement | null,
      dist: 1,
      x0: 0,
      xE: 0,
    };

    const update = () => {
      if (!mqV.matches) return;
      const headY = window.scrollY + window.innerHeight * 0.62 - rootTop;
      A.ease(lenAt(A, headY));
      B.ease(lenAt(B, headY));
      svcNodes.forEach((n) => pop(n, headY >= n.at));
    };

    // The sideways piece is driven by where the pinned track actually is, so it stays glued to the steps.
    const tickSide = () => {
      if (!side.on || !H || !side.track || !H.L) return;
      const tx = Number(gsap.getProperty(side.track, "x")) || 0;
      const p = clamp(-tx / side.dist, 0, 1);
      const headX = side.x0 + p * (side.xE - side.x0);
      apply(H, lenAt(H, headX));
      stepNodes.forEach((n) => pop(n, headX >= n.at - 2));
    };
    gsap.ticker.add(tickSide);

    const build = () => {
      side.on = false;
      if (!mqV.matches) return;

      const servicesEl = q<HTMLElement>("#services");
      const processEl = q<HTMLElement>("#process");
      const pillarsEl = q<HTMLElement>(".pillars");
      const stackEl = q<HTMLElement>(".stack");
      const workEl = q<HTMLElement>(".work");
      const ringEl = q<HTMLElement>(".team__ring");
      if (
        !servicesEl ||
        !processEl ||
        !pillarsEl ||
        !stackEl ||
        !workEl ||
        !ringEl
      )
        return;

      const W = el.clientWidth;
      const Hh = el.scrollHeight;
      rootTop = el.getBoundingClientRect().top + window.scrollY;
      svgEl.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
      g.setAttribute("y2", String(Hh / 2));

      const gutter = parseFloat(getComputedStyle(servicesEl).paddingLeft) || 64;
      const laneL = gutter / 2;
      const laneR = W - gutter / 2;

      const ptsA: Pt[] = [];
      const ptsB: Pt[] = [];
      let cur = ptsA;
      const add = (x: number, y: number) => {
        const last = cur[cur.length - 1];
        cur.push([x, last && y <= last[1] + 4 ? last[1] + 4 : y]);
      };
      const lane = (
        x: number,
        y0: number,
        y1: number,
        step: number,
        amp: number,
      ) => {
        let i = 0;
        for (let y = y0; y < y1; y += step) add(x + (i++ % 2 ? amp : 0), y);
        add(x, y1);
      };

      // Services: down the left margin with a node at each service.
      const sTop = offsetIn(servicesEl).y;
      const sBot = sTop + servicesEl.offsetHeight;
      add(laneL, sTop + 40);
      const rows = Array.from(
        servicesEl.querySelectorAll<HTMLElement>(".svc-row"),
      );
      const centers = rows.map((r) => offsetIn(r).y + r.offsetHeight / 2);
      svcNodes = [];
      centers.forEach((c, i) => {
        if (i > 0) add(laneL + 16, (centers[i - 1] + c) / 2);
        add(laneL, c);
        places.current[i]?.setAttribute(
          "transform",
          `translate(${laneL} ${c})`,
        );
        svcNodes.push({ pop: pops.current[i], at: c, shown: false });
      });
      const lastC = centers[centers.length - 1] ?? sTop;

      const pTop = offsetIn(processEl).y;
      const pBot = pTop + processEl.offsetHeight;
      const pinEl = q<HTMLElement>(".process__pin");
      const trackEl = q<HTMLElement>(".process__track");
      const sideways =
        mqH.matches && !!pinEl && !!trackEl && !!H && !!hSvg && !!hGrad;

      if (sideways && pinEl && trackEl && H && hSvg && hGrad) {
        // 1) Arrive at the left of the pinned view, bending to the right.
        const pinH = pinEl.offsetHeight;
        const cA = pTop + pinH / 2;
        const cB = pBot - pinH / 2;
        lane(laneL, lastC + 140, cA - 90, 520, 18);
        add(laneL, cA - 80);
        add(laneL + 40, cA - 20);
        add(laneL + 110, cA);

        // 2) The sideways piece lives inside the track, so it travels with the steps.
        const Ht = trackEl.offsetHeight;
        const trackW = trackEl.scrollWidth;
        side.track = trackEl;
        side.dist = Math.max(1, trackW - window.innerWidth);
        side.x0 = laneL + 110;
        side.xE = trackW - gutter / 2 - 110;
        hSvg.setAttribute("viewBox", `0 0 ${trackW} ${Ht}`);
        hGrad.setAttribute("x2", String(trackW / 2));

        const hp: Pt[] = [[side.x0, Ht * 0.5]];
        const stepEls = Array.from(
          trackEl.querySelectorAll<HTMLElement>(".step"),
        );
        const hPlaces = Array.from(
          hSvg.querySelectorAll<SVGGElement>(".process__place"),
        );
        const hPops = Array.from(
          hSvg.querySelectorAll<SVGGElement>(".process__pop"),
        );
        stepNodes = [];
        stepEls.forEach((s, i) => {
          const x = Math.max(s.offsetLeft, hp[hp.length - 1][0] + 4);
          // Steps alternate between sitting low and high, so the line weaves through the gap between them.
          const y = Ht * (i % 2 === 0 ? 0.36 : 0.64);
          hp.push([x, y]);
          hPlaces[i]?.setAttribute("transform", `translate(${x} ${y})`);
          stepNodes.push({ pop: hPops[i] ?? null, at: x, shown: false });
        });
        hp.push([side.xE, Ht * 0.5]);
        load(H, smooth(hp, 0), 0);

        // 3) Leave on the right, bending down.
        cur = ptsB;
        add(laneR - 110, cB);
        add(laneR - 40, cB + 20);
        add(laneR, cB + 80);
        lane(
          laneR,
          cB + 140,
          offsetIn(pillarsEl).y + pillarsEl.offsetHeight - 90,
          520,
          20,
        );
        side.on = true;
      } else {
        // No sideways scroll (reduced motion): swoop across and run down the right margin instead.
        if (H) load(H, "", 0);
        add(laneL, sBot - 90);
        add(W * 0.5, sBot - 10);
        add(laneR, sBot + 70);
        lane(laneR, sBot + 110, pBot - 30, 640, 20);
        lane(
          laneR,
          pBot + 40,
          offsetIn(pillarsEl).y + pillarsEl.offsetHeight - 90,
          520,
          20,
        );
      }

      // Swoop back to the left margin around the Stack section.
      const pilBot = offsetIn(pillarsEl).y + pillarsEl.offsetHeight;
      add(laneR, pilBot - 70);
      add(W * 0.5, pilBot - 10);
      add(laneL, pilBot + 50);

      const stBot = offsetIn(stackEl).y + stackEl.offsetHeight;
      lane(laneL, pilBot + 110, stBot - 20, 520, 18);

      const wBot = offsetIn(workEl).y + workEl.offsetHeight;
      lane(laneL, stBot + 40, wBot - 140, 520, 18);

      // Final swoop to the ring the founder's badge hangs from.
      const ring = offsetIn(ringEl);
      const badgeX = ring.x + ringEl.offsetWidth / 2;
      const ringY = ring.y + ringEl.offsetHeight / 2;
      add(W * 0.45, wBot - 40);
      add(badgeX, ringY - 80);
      add(badgeX, ringY);

      load(A, smooth(ptsA, 1), 1);
      load(B, ptsB.length > 1 ? smooth(ptsB, 1) : "", 1);

      if (reduce) {
        [A, B].forEach((pc) => {
          pc.proxy.len = pc.L;
          apply(pc, pc.L);
        });
        svcNodes.forEach((n) => n.pop && gsap.set(n.pop, { scale: 1 }));
      } else {
        apply(A, A.proxy.len);
        apply(B, B.proxy.len);
      }
    };

    const refresh = () => {
      build();
      if (!reduce) update();
    };

    const st = reduce
      ? null
      : ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: update,
          onRefresh: refresh,
        });

    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refresh);
    });
    ro.observe(el);
    mqV.addEventListener("change", refresh);
    refresh();

    return () => {
      st?.kill();
      ro.disconnect();
      cancelAnimationFrame(frame);
      mqV.removeEventListener("change", refresh);
      gsap.ticker.remove(tickSide);
      gsap.killTweensOf(A.proxy);
      gsap.killTweensOf(B.proxy);
    };
  }, []);

  return (
    <div className="journey" ref={root}>
      <svg
        className="journey__svg"
        ref={svg}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient
            id="journey-grad"
            ref={grad}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="0"
            y2="1000"
            spreadMethod="reflect"
          >
            <stop offset="0" style={{ stopColor: "var(--blue)" }} />
            <stop offset="1" style={{ stopColor: "var(--purple)" }} />
          </linearGradient>
        </defs>
        <path className="journey__path" ref={pathA} />
        <path className="journey__path" ref={pathB} />
        {services.map((s, i) => (
          <g
            key={s.title}
            ref={(n) => {
              places.current[i] = n;
            }}
          >
            <g
              className="journey__pop"
              ref={(n) => {
                pops.current[i] = n;
              }}
            >
              <circle className="journey__node" r="15" />
              <circle className="journey__core" r="5" />
            </g>
          </g>
        ))}
        <circle className="journey__head" ref={dotA} r="7" />
        <circle className="journey__head" ref={dotB} r="7" />
      </svg>
      {children}
    </div>
  );
}
