"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import {
  gsap,
  SplitText,
  useGSAP,
  onReady,
  prefersReducedMotion,
} from "@/src/lib/gsap";

type Props = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  /** "lines": masked line-by-line rise. "scrub": words light up as you scroll. */
  mode?: "lines" | "scrub";
  /** Hold the animation until the preloader has finished (use for above-the-fold text). */
  waitReady?: boolean;
  delay?: number;
};

export default function Reveal({
  as: Tag = "div",
  className,
  children,
  mode = "lines",
  waitReady = false,
  delay = 0,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const Component = Tag as ElementType;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;

      if (mode === "scrub") {
        SplitText.create(el, {
          type: "words",
          autoSplit: true,
          onSplit(self) {
            return gsap.fromTo(
              self.words,
              { opacity: 0.14 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.12,
                scrollTrigger: {
                  trigger: el,
                  start: "top 82%",
                  end: "bottom 52%",
                  scrub: true,
                },
              },
            );
          },
        });
        return;
      }

      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        onSplit(self) {
          if (waitReady) {
            const tween = gsap.from(self.lines, {
              yPercent: 115,
              duration: 1.3,
              delay,
              ease: "expo.out",
              stagger: 0.1,
              paused: true,
            });
            onReady(() => tween.play());
            return tween;
          }
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        },
      });
    },
    { scope: ref },
  );

  return (
    <Component ref={ref} className={className}>
      {children}
    </Component>
  );
}
