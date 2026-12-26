"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { gsap } from "gsap";

export function ProjectReveal({ id, children }: { id: string; children: ReactNode }) {
  const article = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = article.current;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!element || preference.matches || !("IntersectionObserver" in window)) return;

    let active = true;
    let context: gsap.Context | undefined;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        // The entire card is visible and usable while the optional timeline loads.
        try {
          const { gsap } = await import("gsap");
          if (!active || preference.matches || element.getBoundingClientRect().bottom < 0) return;
          context = gsap.context(() => {
            gsap
              .timeline({ defaults: { ease: "power2.out", clearProps: "transform,clipPath,opacity" } })
              .from(".preview-stage-shell", {
                clipPath: "inset(0 0 12%)",
                scale: 1.02,
                duration: 0.58,
              })
              .from(".project-heading", { y: 6, opacity: 0.7, duration: 0.4 }, 0.08);
          }, element);
        } catch {
          // The static figure is the fallback when the animation chunk is unavailable.
        }
      },
      { threshold: 0.04 },
    );

    const stop = () => {
      active = false;
      observer.disconnect();
      context?.revert();
    };
    observer.observe(element);
    preference.addEventListener("change", stop);
    return () => {
      stop();
      preference.removeEventListener("change", stop);
    };
  }, []);

  return (
    <div className="project-slot">
      <article id={id} className="project-row project-card" data-optics="project" ref={article}>
        {children}
      </article>
    </div>
  );
}
