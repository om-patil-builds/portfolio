"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { gsap } from "gsap";
import { projects, services } from "@/content/portfolio";
import products from "@/public/images/empirical-products.png";
import { Arrow } from "./mark";

const HOVER_DELAY_MS = 135;
const TRANSITION_DURATION_S = 0.35;

const examples = services.map(service => ({
  project: projects.find(item => service.href.startsWith(`/work/${item.slug}`)),
  architecture: service.href.includes("#case-arch-heading"),
}));

function ServiceIcon({ index }: { index: number }) {
  return (
    <span className="service-icon-wrap" aria-hidden="true">
      {index === 0 && (
        <svg className="service-icon" viewBox="0 0 28 28">
          <rect className="icon-frame" x="3" y="5" width="22" height="17" rx="2" />
          <path className="icon-bar" d="M3 10h22" />
          <path className="icon-dots" d="M7 7.5h1M10.5 7.5h1" />
          <path className="icon-stand" d="M14 22v4M9 26h10" />
        </svg>
      )}
      {index === 1 && (
        <svg className="service-icon" viewBox="0 0 28 28">
          <path className="icon-layer-top" d="m2 8 12-6 12 6-12 6Z" />
          <path className="icon-layer-mid" d="m2 14 12 6 12-6" />
          <path className="icon-layer-bot" d="m2 20 12 6 12-6" />
        </svg>
      )}
      {index === 2 && (
        <svg className="service-icon" viewBox="0 0 28 28">
          <path className="icon-bracket-left" d="m8 7-6 7 6 7" />
          <path className="icon-bracket-right" d="m20 7 6 7-6 7" />
          <path className="icon-slash" d="m16 4-4 20" />
        </svg>
      )}
    </span>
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
  const imageRef = useRef<HTMLImageElement>(null);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    if (architecture || !imageRef.current) return;
    if (imageRef.current.complete && imageRef.current.naturalWidth > 0) {
      onReadyRef.current();
    }
  }, [architecture]);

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
      <div className="stage-grid" aria-hidden="true" />
      <svg className="stage-orbits" viewBox="0 0 600 460" aria-hidden="true">
        {[120, 170, 220, 270, 320, 370].map(radius => (
          <circle key={radius} cx="330" cy="235" r={radius} />
        ))}
      </svg>
      {architecture ? (
        <ol className="flow" aria-label="GeoIntelligent architecture">
          {project.architecture.map((node, nodeIndex) => {
            const hasNext = nodeIndex < project.architecture.length - 1;
            return (
              <li
                key={node.step}
                style={{ "--flow-index": nodeIndex } as CSSProperties}
              >
                <i aria-hidden="true" />
                <span className="flow-conduit" aria-hidden="true">
                  <span className="flow-node" />
                  {hasNext && (
                    <span className="flow-link">
                      <span className="flow-packet" />
                    </span>
                  )}
                </span>
                <span className="mono">{node.step}</span>
                <strong>{node.stack}</strong>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="browser-stack">
          <div className="browser">
            <div className="browser-chrome mono">
              <i />
              <span>{new URL(project.links[0].href).hostname.replace(/^www\./, "")}</span>
              <Arrow />
            </div>
            <div className="browser-viewport">
              {failed ? (
                <p className="preview-fallback">{project.imageAlt}</p>
              ) : (
                <Image
                  ref={imageRef}
                  src={project.image}
                  alt={project.imageAlt}
                  loading="eager"
                  sizes="(max-width: 720px) 76vw, (max-width: 1700px) 38vw, 645px"
                  onLoad={onReady}
                  onError={() => {
                    setFailed(true);
                    onReady();
                  }}
                />
              )}
            </div>
          </div>
          {!failed && (
            <div className="pocket-browser" aria-hidden="true">
              <Image src={mobile} alt="" loading="eager" sizes="(max-width: 720px) 25vw, 195px" />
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
  const selectedRef = useRef(0);
  const ready = useRef(new Set<number>());
  const transition = useRef<gsap.core.Timeline | null>(null);
  const hoverTimer = useRef<number | null>(null);
  const instantHeader = useRef<HTMLButtonElement | null>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  function clearHoverTimer() {
    if (hoverTimer.current !== null) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  }

  function canHoverSwitch() {
    return (
      matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !matchMedia("(max-width: 720px)").matches
    );
  }

  useLayoutEffect(() => {
    const button = instantHeader.current;
    if (!button) return;
    instantHeader.current = null;
    button.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [selected]);

  useEffect(() => {
    selectedRef.current = selected;
    if (!list.current) return;
    const panels = list.current.querySelectorAll<HTMLElement>(".service-panel");
    panels.forEach((panel, index) => {
      panel.inert = index !== selected;
    });
  }, [selected]);

  useEffect(() => {
    const showcase = showcaseRef.current;
    const servicesList = list.current;
    if (!showcase || !servicesList) return;

    function syncDesktopHeight() {
      if (!showcase || !servicesList) return;
      if (matchMedia("(max-width: 720px)").matches) {
        showcase.style.removeProperty("min-height");
        return;
      }
      const headers = Array.from(servicesList.querySelectorAll<HTMLElement>("article > h3"));
      const bodies = Array.from(servicesList.querySelectorAll<HTMLElement>(".service-body"));
      const exampleEl = servicesList.querySelector<HTMLElement>(".example");
      const headersHeight = headers.reduce((sum, el) => sum + el.getBoundingClientRect().height, 0);
      const maxBodyHeight = bodies.reduce(
        (max, el) => Math.max(max, el.getBoundingClientRect().height),
        0,
      );
      const exampleHeight = exampleEl?.getBoundingClientRect().height ?? 0;
      const minHeight = Math.ceil(Math.max(headersHeight + maxBodyHeight, exampleHeight));
      if (minHeight > 0) showcase.style.minHeight = `${minHeight}px`;
    }

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      transition.current?.progress(1);
      syncDesktopHeight();
    };
    syncDesktopHeight();
    const observer = new ResizeObserver(syncDesktopHeight);
    observer.observe(showcase);
    motion.addEventListener("change", finish);
    window.addEventListener("resize", finish);
    return () => {
      clearHoverTimer();
      transition.current?.kill();
      observer.disconnect();
      motion.removeEventListener("change", finish);
      window.removeEventListener("resize", finish);
    };
  }, []);

  function select(index: number, button: HTMLButtonElement) {
    if (index === selectedRef.current || !list.current) return;
    transition.current?.kill();
    selectedRef.current = index;
    setSelection(index);
    if (examples[index].architecture || ready.current.has(index)) setVisible(index);

    const panels = Array.from(list.current.querySelectorAll<HTMLElement>(".service-panel"));
    const heights = panels.map(panel => panel.getBoundingClientRect().height);
    const targetHeight = panels[index].firstElementChild!.getBoundingClientRect().height;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mobile = matchMedia("(max-width: 720px)").matches;
    if (reducedMotion) {
      if (mobile) instantHeader.current = button;
      gsap.set(panels, { clearProps: "height" });
      transition.current = null;
      return;
    }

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

    // Animate from the live sizes so a second hover/click can reverse a partial transition.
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
        duration: TRANSITION_DURATION_S,
        ease: "power3.inOut",
        onUpdate() {
          if (!scrollDelta || listeners.signal.aborted) return;
          window.scrollTo({ top: scrollStart + scrollDelta * this.ratio, behavior: "instant" });
        },
      },
    );
  }

  function scheduleHover(index: number, event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || !canHoverSwitch()) return;
    clearHoverTimer();
    if (index === selectedRef.current) return;
    const button = event.currentTarget.querySelector<HTMLButtonElement>("h3 button");
    if (!button) return;
    hoverTimer.current = window.setTimeout(() => {
      hoverTimer.current = null;
      if (index !== selectedRef.current) select(index, button);
    }, HOVER_DELAY_MS);
  }

  function cancelHover(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    clearHoverTimer();
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLButtonElement>) {
    if (!list.current) return;
    const buttons = Array.from(list.current.querySelectorAll<HTMLButtonElement>("article > h3 button"));
    let targetIndex: number | null = null;
    if (event.key === "ArrowDown") targetIndex = (index + 1) % buttons.length;
    else if (event.key === "ArrowUp") targetIndex = (index - 1 + buttons.length) % buttons.length;
    else if (event.key === "Home") targetIndex = 0;
    else if (event.key === "End") targetIndex = buttons.length - 1;
    if (targetIndex === null) return;
    event.preventDefault();
    buttons[targetIndex]?.focus();
  }

  return (
    <div className="showcase" ref={showcaseRef} data-reveal>
      <div className="services" ref={list} onPointerLeave={clearHoverTimer}>
        {services.map(({ name, detail, deliverables, example, href }, index) => {
          const open = selected === index;
          return (
            <article
              key={name}
              data-open={open}
              onPointerEnter={event => scheduleHover(index, event)}
              onPointerLeave={cancelHover}
            >
              <h3>
                <button
                  type="button"
                  aria-controls={`service-${index}`}
                  aria-expanded={open}
                  aria-disabled={open}
                  onClick={event => {
                    clearHoverTimer();
                    select(index, event.currentTarget);
                  }}
                  onKeyDown={event => handleKeyDown(index, event)}
                >
                  <ServiceIcon index={index} />
                  <span className="service-title-stack">
                    <span className="service-index mono">0{index + 1}</span>
                    <span className="service-name">{name}</span>
                  </span>
                  <span className="service-toggle" aria-hidden="true" />
                </button>
              </h3>
              <div className="service-panel" id={`service-${index}`}>
                <div className="service-body">
                  <div className="service-copy">
                    <p>{detail}</p>
                    <ul className="service-deliverables" aria-label={`${name} deliverables`}>
                      {deliverables.map(item => (
                        <li key={item} className="mono">
                          {item}
                        </li>
                      ))}
                    </ul>
                    <Link href={href} className="line">
                      {example} <Arrow />
                    </Link>
                  </div>
                  <Example
                    index={index}
                    visible={visible === index}
                    onReady={() => {
                      ready.current.add(index);
                      if (selectedRef.current === index) setVisible(index);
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
