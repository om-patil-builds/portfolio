"use client";

import { useEffect, useRef } from "react";
import styles from "./home-pointer-effects.module.css";

export function HomePointerEffects() {
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = glow.current;
    const main = element?.closest("main");
    if (!element || !main || navigator.maxTouchPoints > 0) return;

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
        if (current === generation && preference.matches && main && element) {
          teardown = installPointerMotion(main, element);
        }
      }).catch(() => { /* The static homepage works independently of the enhancement. */ });
    }
    sync();
    preference.addEventListener("change", sync);
    return () => {
      generation++;
      preference.removeEventListener("change", sync);
      teardown?.();
    };
  }, []);

  return <div ref={glow} className={styles.glow} aria-hidden="true" />;
}
