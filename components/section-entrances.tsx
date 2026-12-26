"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { gsap } from "gsap";

export function SectionEntrances({ children }: { children: ReactNode }) {
  const region = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!region.current || !("IntersectionObserver" in window)) return;
    const sections = region.current.querySelectorAll(":scope > section");
    const animations = new Set<gsap.core.Tween>();
    let disposed = false;
    const observer = new IntersectionObserver(
      async entries => {
        const visible = entries.filter(entry => entry.isIntersecting);
        visible.forEach(entry => observer.unobserve(entry.target));
        if (!visible.length || preference.matches) return;
        visible.forEach(({ target }) => target.setAttribute("data-entered", ""));
        try {
          const { gsap } = await import("gsap");
          if (disposed || preference.matches) return;
          for (const { target } of visible) {
            const items = target.querySelectorAll("[data-reveal]");
            if (!items.length) continue;
            const tween = gsap.from(items, {
              y: 11,
              opacity: 0.62,
              duration: 0.48,
              stagger: 0.055,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
            animations.add(tween);
          }
        } catch {
          // Sections are readable before enhancement and when the animation chunk is unavailable.
        }
      },
      { threshold: 0, rootMargin: "0px 0px -5%" },
    );
    function sync() {
      observer.disconnect();
      animations.forEach(animation => animation.revert());
      animations.clear();
      sections.forEach(section => {
        section.removeAttribute("data-entered");
        if (!preference.matches && !disposed) observer.observe(section);
      });
    }
    sync();
    preference.addEventListener("change", sync);
    return () => {
      disposed = true;
      sync();
      preference.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={region} className="shell body-sections">
      {children}
    </div>
  );
}
