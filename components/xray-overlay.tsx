"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

interface BlueprintBox {
  id: string;
  label: string;
  meta: string;
  top: number;
  left: number;
  width: number;
  height: number;
}

const REGION_BLUEPRINTS: { selector: string; label: string; meta: string }[] = [
  {
    selector: "header.header",
    label: "CLIENT SHELL",
    meta: "Sticky header · ViewTransition(site-header)",
  },
  {
    selector: "#home",
    label: "SERVER + GLSL HERO",
    meta: "Eager LCP Photo · WebGL2 Pixel Reconstruction",
  },
  { selector: "#work", label: "3D WORK SHOWCASE", meta: "IntersectionObserver · Procedural R3F Rigs" },
  { selector: "#about", label: "SERVER SECTION", meta: "Biography · Experience & education" },
  { selector: "#stack", label: "ECOSYSTEM ISLAND", meta: "SVG Bezier Graph · Synced StackConsole" },
  { selector: "#experience", label: "SCROLL TIMELINE", meta: "Lenis + GSAP ScrollTrigger Scrub" },
  { selector: "#freelance", label: "SERVICES", meta: "Service previews · Case study links" },
  { selector: "#achievements", label: "RECOGNITION", meta: "Server-rendered · Team result" },
  { selector: "#contact", label: "CONTACT ISLAND", meta: "Mailto Composer · Clipboard API" },
  {
    selector: "main.case",
    label: "DYNAMIC CASE STUDY",
    meta: "generateStaticParams · ViewTransition Morph",
  },
  { selector: ".case-architecture", label: "SYSTEM TOPOLOGY", meta: "Interactive Architecture Flow" },
];

export function XRayOverlay() {
  const [active, setActive] = useState(false);
  const [boxes, setBoxes] = useState<BlueprintBox[]>([]);
  const [viewportInfo, setViewportInfo] = useState({ width: 0, theme: "light" });
  const pathname = usePathname();

  useEffect(() => {
    const onToggleEvent = () => setActive(prev => !prev);
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const editing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (editing) return;

      if (event.shiftKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === "x") {
        event.preventDefault();
        setActive(prev => !prev);
      } else if (event.key === "Escape") {
        setActive(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("portfolio:toggle-xray", onToggleEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("portfolio:toggle-xray", onToggleEvent);
    };
  }, []);

  useEffect(() => {
    if (!active) {
      document.documentElement.removeAttribute("data-xray");
      return;
    }

    document.documentElement.setAttribute("data-xray", "true");

    function measure() {
      const scrollX = window.scrollX;
      const scrollY = window.scrollY;
      const next: BlueprintBox[] = [];

      for (const spec of REGION_BLUEPRINTS) {
        const el = document.querySelector<HTMLElement>(spec.selector);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        next.push({
          id: spec.selector,
          label: spec.label,
          meta: `${spec.meta} · ${Math.round(rect.width)}×${Math.round(rect.height)}`,
          top: rect.top + scrollY,
          left: rect.left + scrollX,
          width: rect.width,
          height: rect.height,
        });
      }

      setBoxes(next);
      setViewportInfo({
        width: window.innerWidth,
        theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
      });
    }

    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure, { passive: true });
    const themeObserver = new MutationObserver(measure);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      themeObserver.disconnect();
      document.documentElement.removeAttribute("data-xray");
    };
  }, [active, pathname]);

  if (!active) return null;

  return (
    <>
      <div className="xray-layer" aria-hidden="true">
        {boxes.map(box => (
          <div
            key={box.id}
            className="xray-box"
            style={{
              top: `${box.top}px`,
              left: `${box.left}px`,
              width: `${box.width}px`,
              height: `${box.height}px`,
            }}
          >
            <span className="xray-tag">
              <strong>{box.label}</strong>
              <span>{box.meta}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="xray-hud glass" role="status" aria-live="polite">
        <span className="xray-dot" aria-hidden="true" />
        <span className="xray-hud-text">
          X-RAY · {viewportInfo.width}PX · {viewportInfo.theme.toUpperCase()} · {boxes.length} REGIONS
        </span>
        <button
          type="button"
          className="chip xray-close"
          onClick={() => setActive(false)}
          aria-label="Exit Architecture X-Ray mode"
        >
          Exit (Shift+X)
        </button>
      </div>
    </>
  );
}
