"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./home-pointer-effects.module.css";

export function HomePointerEffects() {
  const glow = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const element = glow.current;
    if (!element || navigator.maxTouchPoints > 0) return;

    const preference = matchMedia("(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)");
    let teardown: (() => void) | undefined;
    let generation = 0;

    function sync() {
      generation++;
      teardown?.();
      teardown = undefined;
      if (!preference.matches) return;

      const current = generation;
      void import("./home-pointer-motion").then(({ installPointerMotion }) => {
        if (current === generation && preference.matches && element) {
          teardown = installPointerMotion(document.body, element);
        }
      }).catch(() => { /* The static page works independently of pointer enhancements. */ });
    }
    sync();
    preference.addEventListener("change", sync);
    return () => {
      generation++;
      preference.removeEventListener("change", sync);
      teardown?.();
    };
  }, [pathname]);

  return <div ref={glow} className={styles.glow} aria-hidden="true" />;
}
