"use client";

import { useEffect, useRef, useState } from "react";
import { PortraitEntrance } from "./portrait-dissolve";

const PORTRAIT_MOTION_QUERY = "(prefers-reduced-motion: no-preference) and (forced-colors: none)";

export function PortraitOptics() {
  const markerRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"pending" | "active" | "done">("pending");

  useEffect(() => {
    const pane = markerRef.current?.closest<HTMLElement>(".portrait-pane");
    if (!pane) return;

    const media = matchMedia(PORTRAIT_MOTION_QUERY);
    const device = navigator as Navigator & { connection?: { saveData?: boolean } };

    function sync() {
      if (!pane) return;
      if (!media.matches || device.connection?.saveData) {
        pane.setAttribute("data-entrance", "done");
        setPhase("done");
      } else {
        setPhase(current => (current === "done" ? "done" : "active"));
      }
    }

    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
    };
  }, []);

  return (
    <>
      <span ref={markerRef} hidden aria-hidden="true" />
      {phase === "active" && <PortraitEntrance onComplete={() => setPhase("done")} />}
    </>
  );
}
