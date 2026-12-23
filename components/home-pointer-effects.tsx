"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";


export function HomePointerEffects() {
  const pathname = usePathname();

  useEffect(() => {
    if (navigator.maxTouchPoints > 0) return;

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
        if (current === generation && preference.matches) {
          teardown = installPointerMotion(document.body);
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

  return null;
}
