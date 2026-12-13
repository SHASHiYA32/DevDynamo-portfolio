"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, onReady } from "@/src/lib/gsap";

/**
 * A single flat full-screen quad running a fragment shader: a slow, domain-warped
 * noise field in your blue and purple. No 3D objects, no camera movement.
 */
const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime, uStrength, uScroll, uDark;
  uniform vec2 uRes, uMouse;
  uniform vec3 uBg, uA, uB;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.02 + 7.1;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uRes.x / uRes.y;
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    p.y += uScroll * 0.25;
    float t = uTime * 0.05;

    vec2 q = vec2(fbm(p * 1.3 + vec2(0.0, t)), fbm(p * 1.3 + vec2(5.2, 1.3) - t));
    vec2 r = vec2(fbm(p * 1.8 + 3.0 * q + vec2(1.7, 9.2) + t * 1.4),
                  fbm(p * 1.8 + 3.0 * q + vec2(8.3, 2.8) - t * 1.1));
    float f = fbm(p * 1.2 + 2.2 * r);

    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
    f += smoothstep(0.6, 0.0, distance(p, m)) * 0.16;

    float hue = smoothstep(0.2, 0.8, r.x * 0.9 + p.x * 0.35 + 0.25);
    vec3 col = mix(uA, uB, hue);

    float body = smoothstep(0.42, 0.86, f);
    float edge = smoothstep(0.0, 0.28, vUv.y); // dissolves into the page at the bottom
    float k = body * edge * uStrength * mix(0.78, 0.95, uDark);

    vec3 outc = mix(uBg, col, k);
    outc += (hash(gl_FragCoord.xy + fract(uTime) * 60.0) - 0.5) * mix(0.025, 0.04, uDark);
    gl_FragColor = vec4(outc, 1.0);
  }
`;

function hexToVec3(hex: string) {
  let h = hex.trim().replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  const n = parseInt(h, 16);
  return new THREE.Vector3(
    ((n >> 16) & 255) / 255,
    ((n >> 8) & 255) / 255,
    (n & 255) / 255,
  );
}

export default function ShaderBackground() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = host.current;
    const cv = canvas.current;
    if (!wrap || !cv) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: cv,
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      wrap.dataset.fallback = "true"; // CSS gradient takes over
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const uniforms = {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uBg: { value: new THREE.Vector3() },
      uA: { value: new THREE.Vector3() },
      uB: { value: new THREE.Vector3() },
      uStrength: { value: reduce ? 1 : 0 },
      uScroll: { value: 0 },
      uDark: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(geometry, material));

    const draw = () => renderer.render(scene, camera);

    // Colours come from the CSS variables, so the field follows the theme and your brand hexes.
    const readTheme = () => {
      const root = document.documentElement;
      const cs = getComputedStyle(root);
      uniforms.uBg.value.copy(hexToVec3(cs.getPropertyValue("--bg")));
      uniforms.uA.value.copy(hexToVec3(cs.getPropertyValue("--blue")));
      uniforms.uB.value.copy(hexToVec3(cs.getPropertyValue("--purple")));
      uniforms.uDark.value = root.dataset.theme === "dark" ? 1 : 0;
      if (reduce) draw();
    };
    readTheme();
    const themeObserver = new MutationObserver(readTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const resize = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w, h);
      draw();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);

    const target = new THREE.Vector2(0.5, 0.5);
    const onPointer = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      target.set(
        (e.clientX - r.left) / r.width,
        1 - (e.clientY - r.top) / r.height,
      );
    };

    let raf = 0;
    const tick = (t: number) => {
      uniforms.uTime.value = t / 1000;
      uniforms.uMouse.value.lerp(target, 0.06);
      uniforms.uScroll.value = window.scrollY / window.innerHeight;
      draw();
      raf = requestAnimationFrame(tick);
    };

    let intro: ReturnType<typeof gsap.to> | undefined;
    let unsubscribe = () => {};
    let io: IntersectionObserver | undefined;

    if (!reduce) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      // Only render while the hero is on screen.
      io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          if (!raf) raf = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      });
      io.observe(wrap);
      unsubscribe = onReady(() => {
        intro = gsap.to(uniforms.uStrength, {
          value: 1,
          duration: 2.4,
          ease: "power2.out",
        });
      });
    }

    return () => {
      cancelAnimationFrame(raf);
      intro?.kill();
      unsubscribe();
      io?.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="shader" ref={host} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
