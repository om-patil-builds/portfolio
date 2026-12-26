"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function LenisProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");
    const sync = () => setEnabled(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    function update(time: number) {
      const lenis = lenisRef.current?.lenis;
      lenis?.raf(time * 1000);
      if (lenis?.isScrolling) ScrollTrigger.update();
    }

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, [enabled]);

  // Keep the page mounted when the motion preference changes.
  return (
    <>
      {enabled && (
        <ReactLenis
          ref={lenisRef}
          root
          autoRaf={false}
          options={{
            lerp: 0.085,
            smoothWheel: true,
            stopInertiaOnNavigate: true,
            respectReducedMotion: true,
          }}
        />
      )}
      {children}
    </>
  );
}
