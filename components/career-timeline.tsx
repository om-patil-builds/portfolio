"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface MilestoneItem {
  id: string;
  dates: string;
  title: string;
  subtitle: string;
  logo: string;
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
    if (!container || !fill || items.length < 2) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = Array.from(container.querySelectorAll<HTMLElement>(".career-card"));
      const last = cards[cards.length - 1];
      let stops: number[] = [];
      let current = 0;

      function measure() {
        // Each marker has the same inset from its article's top edge.
        const length = last.offsetTop - cards[0].offsetTop;
        if (!length) return;
        stops = cards.map(card => (card.offsetTop - cards[0].offsetTop) / length);
        gsap.set(fill, { height: length });
      }

      function markProgress(progress: number) {
        const next = Math.max(
          0,
          stops.findLastIndex(stop => stop <= progress),
        );
        if (next === current) return;
        current = next;
        setActiveIndex(next);
      }

      measure();
      const rail = gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          onUpdate() {
            markProgress(this.progress());
          },
          scrollTrigger: {
            trigger: container,
            endTrigger: last,
            start: "top 76%",
            end: "top 70%",
            scrub: 0.26,
            onRefresh(self) {
              measure();
              markProgress(self.animation?.progress() ?? 0);
            },
          },
        },
      );
      gsap.from(container.querySelectorAll(".career-copy"), {
        y: 6,
        opacity: 0.76,
        duration: 0.32,
        stagger: 0.045,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: container, start: "top 82%", once: true },
      });

      const observer = new ResizeObserver(() => rail.scrollTrigger?.refresh());
      cards.forEach(card => observer.observe(card));
      return () => {
        observer.disconnect();
        setActiveIndex(0);
      };
    });
    return () => media.revert();
  }, [items.length]);

  return (
    <div id="experience" ref={containerRef} className="career-timeline">
      <span className="career-rail" aria-hidden="true">
        <span ref={railFillRef} />
      </span>
      {items.map((item, index) => (
        <article
          key={item.id}
          id={item.kind === "education" ? "education" : undefined}
          className={`career-card${index <= activeIndex ? " is-active" : ""}`}
        >
          <span className="mono">{item.dates}</span>
          <div className="career-copy">
            <h4>
              {item.title}
              <Image
                className="career-logo"
                src={item.logo}
                width={36}
                height={36}
                alt=""
                unoptimized
              />
            </h4>
            {item.subtitle && <strong>{item.subtitle}</strong>}
            <p>{item.body}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
