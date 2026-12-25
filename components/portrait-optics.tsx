"use client";

import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { portraitMotion } from "./portrait-panel";
import { PortraitPixels } from "./portrait-dissolve";

const Relief = lazy(() => import("./portrait-relief"));
const desktop = `${portraitMotion} and (min-width: 768px) and (hover: hover) and (pointer: fine)`;

// A missing chunk, unavailable WebGL2 context, or renderer error only affects this layer.
class PortraitBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <PortraitPixels /> : this.props.children;
  }
}

export function PortraitOptics() {
  const marker = useRef<HTMLSpanElement>(null);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<"pending" | "pixels" | "relief">("pending");

  useEffect(() => {
    const box = marker.current?.parentElement;
    const img = box?.querySelector("img");
    if (!box || !img) return;
    const media = matchMedia(desktop);
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    let visible = false;
    let started = false;
    function sync() {
      if (!img) return;
      if (!media.matches || device.connection?.saveData || (device.deviceMemory ?? 8) <= 2) {
        setMode("pixels");
      } else if ((visible || started) && img.complete && img.naturalWidth) {
        started = true;
        setPhoto(img);
        setMode("relief");
      } else {
        setMode("pending");
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(box);
    img.addEventListener("load", sync);
    media.addEventListener("change", sync);
    sync();
    return () => {
      observer.disconnect();
      img.removeEventListener("load", sync);
      media.removeEventListener("change", sync);
    };
  }, []);

  return <>
    <span hidden ref={marker} />
    {mode === "pixels" && <PortraitPixels />}
    {mode === "relief" && photo && <PortraitBoundary>
      <Suspense fallback={null}><Relief photo={photo} /></Suspense>
    </PortraitBoundary>}
  </>;
}
