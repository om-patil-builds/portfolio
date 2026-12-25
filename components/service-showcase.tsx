"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { projects, services } from "@/content/portfolio";
import products from "@/public/images/empirical-products.png";
import { Arrow } from "./mark";

const examples = services.map(service => ({
  project: projects.find(item => service.href.startsWith(`/work/${item.slug}`)),
  architecture: service.href.includes("#case-arch-heading"),
}));

function ServiceIcon({ index }: { index: number }) {
  const paths = [
    "M3 5h22v17H3z M3 10h22 M7 7.5h1 M10 7.5h1 M14 22v4 M9 26h10",
    "m2 8 12-6 12 6-12 6z M2 14l12 6 12-6 M2 20l12 6 12-6",
    "m8 7-6 7 6 7 M20 7l6 7-6 7 M16 3l-4 22",
  ];
  return (
    <svg className="service-icon" viewBox="0 0 28 28" aria-hidden="true">
      <path d={paths[index]} />
    </svg>
  );
}

function Example({
  index,
  visible,
  onReady,
}: {
  index: number;
  visible: boolean;
  onReady: () => void;
}) {
  const { project, architecture } = examples[index];
  const [failed, setFailed] = useState(false);
  if (!project) return null;
  const mobile = project.mobileImage ?? products;

  return (
    <figure
      className="example"
      data-index={index}
      data-visible={visible}
      data-optics="surface"
      aria-hidden={!visible}
    >
      <svg className="stage-orbits" viewBox="0 0 600 460" aria-hidden="true">
        {[120, 165, 210, 255, 300, 345, 390].map(radius => (
          <circle key={radius} cx="335" cy="240" r={radius} />
        ))}
      </svg>
      {architecture ? (
        <ol className="flow" aria-label="GeoIntelligent architecture">
          {project.architecture.map(node => (
            <li key={node.step}>
              <i aria-hidden="true" />
              <span className="mono">{node.step}</span>
              <strong>{node.stack}</strong>
            </li>
          ))}
        </ol>
      ) : (
        <div className="browser-stack">
          <div className="browser">
            <div className="mono">
              <i />
              <span>{new URL(project.links[0].href).hostname.replace(/^www\./, "")}</span>
              <Arrow />
            </div>
            {failed ? (
              <p className="preview-fallback">{project.imageAlt}</p>
            ) : (
              <Image
                src={project.image}
                alt={project.imageAlt}
                sizes="(max-width: 720px) 76vw, (max-width: 1700px) 38vw, 645px"
                onLoad={onReady}
                onError={() => {
                  setFailed(true);
                  onReady();
                }}
              />
            )}
          </div>
          {!failed && (
            <div className="pocket-browser" aria-hidden="true">
              <Image src={mobile} alt="" sizes="(max-width: 720px) 25vw, 195px" />
            </div>
          )}
        </div>
      )}
    </figure>
  );
}

export function ServiceShowcase() {
  const [selection, setSelection] = useState<number | null>(null);
  const selected = selection ?? 0;
  const [visible, setVisible] = useState(0);
  const ready = useRef(new Set<number>());
  const transition = useRef<gsap.core.Timeline | null>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => transition.current?.progress(1);
    motion.addEventListener("change", finish);
    window.addEventListener("resize", finish);
    return () => {
      transition.current?.kill();
      motion.removeEventListener("change", finish);
      window.removeEventListener("resize", finish);
    };
  }, []);

  function select(index: number, button: HTMLButtonElement) {
    if (index === selected || !list.current) return;
    transition.current?.kill();
    setSelection(index);
    if (examples[index].architecture || ready.current.has(index)) setVisible(index);

    const panels = Array.from(list.current.querySelectorAll<HTMLElement>(".service-panel"));
    const heights = panels.map(panel => panel.getBoundingClientRect().height);
    const targetHeight = panels[index].firstElementChild!.getBoundingClientRect().height;
    const mobile = matchMedia("(max-width: 720px)").matches;
    const scrollStart = window.scrollY;
    let scrollDelta = 0;
    const listeners = new AbortController();
    const stopTracking = () => listeners.abort();
    if (mobile) {
      // Only panels above the tapped header move it. Measure once before animating.
      const { top, height } = button.getBoundingClientRect();
      const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      const space = window.innerHeight - targetHeight - height - 16;
      const destination = Math.max(header + 12, Math.min(top, space));
      const collapse = heights.slice(0, index).reduce((total, size) => total + size, 0);
      scrollDelta = top - collapse - destination;
      for (const event of ["touchstart", "wheel", "keydown"]) {
        window.addEventListener(event, stopTracking, { passive: true, signal: listeners.signal });
      }
    }

    // Animate from the live sizes so a second click can reverse a partial transition.
    const timeline = gsap.timeline({
      onInterrupt: stopTracking,
      onComplete: () => {
        stopTracking();
        gsap.set(panels, { clearProps: "height" });
        transition.current = null;
      },
    });
    transition.current = timeline;
    timeline.fromTo(
      panels,
      { height: i => heights[i] },
      {
        height: i => (i === index ? targetHeight : 0),
        duration: 0.32,
        ease: "power3.inOut",
        onUpdate() {
          if (!scrollDelta || listeners.signal.aborted) return;
          window.scrollTo({ top: scrollStart + scrollDelta * this.ratio, behavior: "instant" });
        },
      },
    );
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) timeline.progress(1);
  }

  return (
    <div className="showcase" data-reveal>
      <div className="services" ref={list}>
        {services.map(({ name, detail, example, href }, index) => {
          const open = selected === index;
          return (
            <article key={name} data-open={open}>
              <h3>
                <button
                  type="button"
                  aria-controls={`service-${index}`}
                  aria-expanded={open}
                  aria-disabled={open}
                  onClick={event => select(index, event.currentTarget)}
                >
                  <ServiceIcon index={index} />
                  <span className="service-name">{name}</span>
                  <span className="service-toggle" aria-hidden="true" />
                </button>
              </h3>
              <div
                className="service-panel"
                id={`service-${index}`}
                inert={selection !== null && !open}
              >
                <div className="service-body">
                  <div className="service-copy">
                    <p>{detail}</p>
                    <Link href={href} className="line">
                      {example} <Arrow />
                    </Link>
                  </div>
                  <Example
                    index={index}
                    visible={visible === index}
                    onReady={() => {
                      ready.current.add(index);
                      if (open) setVisible(index);
                    }}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <noscript>
        <style>{`
          .services [data-open="false"] .service-panel { height: auto; }
          .services [data-open="false"] .service-copy { visibility: visible; opacity: 1; }
          .services [data-open="false"] .example, .services .service-toggle { display: none; }
        `}</style>
      </noscript>
    </div>
  );
}
