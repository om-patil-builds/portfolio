"use client";

import { useEffect, useRef, useState } from "react";

export interface MilestoneItem {
  id: string;
  dates: string;
  title: string;
  subtitle: string;
  body: string;
  kind: "experience" | "education";
}

export function CareerTimeline({ items }: { items: MilestoneItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const fill = railFillRef.current;
    if (!container || !fill) return;

    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) {
      fill.style.transform = "scale(1)";
      return;
    }

    let disposed = false;
    let ctx: { revert: () => void } | undefined;

    void (async () => {
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (disposed || preference.matches) return;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          const cards = container.querySelectorAll<HTMLElement>(".career-card");
          gsap.fromTo(
            fill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: container,
                start: "top 78%",
                end: "bottom 58%",
                scrub: 0.35,
                onUpdate: self => {
                  const idx = Math.min(
                    items.length - 1,
                    Math.max(0, Math.floor(self.progress * items.length)),
                  );
                  setActiveIndex(idx);
                },
              },
            },
          );

          if (cards.length) {
            gsap.from(cards, {
              y: 14,
              duration: 0.45,
              stagger: 0.08,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: container,
                start: "top 82%",
                once: true,
              },
            });
          }
        }, container);
      } catch {
        fill.style.transform = "scale(1)";
      }
    })();

    const onMotionChange = () => {
      if (preference.matches) {
        ctx?.revert();
        fill.style.transform = "scale(1)";
      }
    };
    preference.addEventListener("change", onMotionChange);

    return () => {
      disposed = true;
      preference.removeEventListener("change", onMotionChange);
      ctx?.revert();
    };
  }, [items.length]);

  return (
    <div id="experience" ref={containerRef} className="career-timeline">
      <span className="career-rail" aria-hidden="true"><span ref={railFillRef} /></span>
      {items.map((item, index) => (
        <article key={item.id} id={item.kind === "education" ? "education" : undefined}
          className={`career-card${index <= activeIndex ? " is-active" : ""}`}>
          <p className="label">{item.dates}</p>
          <h3>{item.title}</h3>
          <strong>{item.subtitle}</strong>
          <p>{item.body}</p>
        </article>
      ))}
    </div>
  );
}
