"use client";

import { useEffect, useRef } from "react";

const motionQuery = "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)";

export function HeroMotion() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hero = marker.current?.closest<HTMLElement>("#home");
    if (!hero) return;

    const preference = matchMedia(motionQuery);
    let disposed = false;
    let cleanup: (() => void) | undefined;

    async function setup() {
      cleanup?.();
      cleanup = undefined;
      if (disposed || !preference.matches || !hero) return;

      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (disposed || !preference.matches) return;
        gsap.registerPlugin(ScrollTrigger);

        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px)", () => {
          const leftTop = hero.querySelector<HTMLElement>(".hero-left-top");
          const leftBottom = hero.querySelector<HTMLElement>(".hero-left-bottom");
          const rightVisual = hero.querySelector<HTMLElement>(".hero-right-visual");
          const scrollBar = hero.querySelector<HTMLElement>(".hero-scroll-bar");

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          });

          if (leftTop) {
            tl.to(leftTop, { y: -22, opacity: 0.86, ease: "none" }, 0);
          }
          if (leftBottom) {
            tl.to(leftBottom, { y: -16, opacity: 0.9, ease: "none" }, 0);
          }
          if (rightVisual) {
            tl.to(rightVisual, { y: -10, ease: "none" }, 0);
          }
          if (scrollBar) {
            tl.to(scrollBar, { y: -6, opacity: 0.35, ease: "none" }, 0);
          }
        });

        let refreshFrame = 0;
        const resize = new ResizeObserver(() => {
          if (refreshFrame) return;
          refreshFrame = requestAnimationFrame(() => {
            refreshFrame = 0;
            ScrollTrigger.refresh();
          });
        });
        resize.observe(hero);

        cleanup = () => {
          cancelAnimationFrame(refreshFrame);
          resize.disconnect();
          mm.revert();
        };
      } catch {
        // Hero remains fully functional without scroll enhancement.
      }
    }

    void setup();
    preference.addEventListener("change", setup);

    return () => {
      disposed = true;
      preference.removeEventListener("change", setup);
      cleanup?.();
    };
  }, []);

  return <span ref={marker} hidden aria-hidden="true" />;
}
