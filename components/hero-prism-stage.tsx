"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { usePortraitState } from "./portrait-panel";

const HeroPrism3D = dynamic(
  () => import("./hero-prism-3d").then(mod => ({ default: mod.HeroPrism3D })),
  { ssr: false },
);

function StaticPrismFallback({ label }: { label: string }) {
  return (
    <div className="prism prism-fallback" aria-hidden="true">
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="13" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
        <polygon points="16,4 26,16 16,28 6,16" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
        <line x1="16" y1="4" x2="16" y2="28" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      </svg>
      <span className="prism-meta">
        <strong>3D PRISM</strong>
        <small>{label}</small>
      </span>
    </div>
  );
}

export function HeroPrismStage() {
  const { activeMode, modeLabel } = usePortraitState();
  const stageRef = useRef<HTMLDivElement>(null);
  const [canRender3D, setCanRender3D] = useState(false);
  const [inView, setInView] = useState(true);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const media = matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const checkWebGL = () => {
      try {
        const test = document.createElement("canvas");
        return Boolean(test.getContext("webgl2") || test.getContext("webgl"));
      } catch {
        return false;
      }
    };

    const sync = () => {
      setCanRender3D(media.matches && checkWebGL());
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = stageRef.current;
    if (!node || !("IntersectionObserver" in window)) return;

    let intersecting = true;
    const syncView = () => setInView(intersecting && document.visibilityState === "visible");

    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting;
        syncView();
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", syncView);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncView);
    };
  }, []);

  if (!canRender3D) {
    return (
      <div ref={stageRef}>
        <StaticPrismFallback label={modeLabel} />
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className={`prism prism-3d${dragging ? " is-dragging" : ""}`}
      role="img"
      aria-label={`Interactive 3D optical glass and titanium prism, ${modeLabel} mode. Drag to orbit.`}
    >
      <div className="prism-viewport">
        <HeroPrism3D activeMode={activeMode} activeInView={inView} onDragChange={setDragging} />
      </div>
      <div className="prism-meta" aria-hidden="true">
        <strong>3D PRISM</strong>
        <small>{dragging ? "ORBITING" : "DRAG · TILT"}</small>
        <span className="prism-mode-tag">{modeLabel}</span>
      </div>
    </div>
  );
}
