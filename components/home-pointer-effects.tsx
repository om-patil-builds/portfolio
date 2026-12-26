"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

type PointerMotion = typeof import("./home-pointer-motion");

function observePointerPreference(install: (motion: PointerMotion) => () => void) {
  const preference = matchMedia(
    "(pointer: fine) and (hover: hover) and (forced-colors: none) and (prefers-reduced-motion: no-preference)",
  );
  let teardown: (() => void) | undefined;
  let generation = 0;

  function sync() {
    generation++;
    teardown?.();
    teardown = undefined;
    if (!preference.matches) return;

    const current = generation;
    void import("./home-pointer-motion")
      .then(motion => {
        if (current === generation && preference.matches) {
          teardown = install(motion);
        }
      })
      .catch(() => {
        /* The static page works independently of pointer enhancements. */
      });
  }
  sync();
  preference.addEventListener("change", sync);
  return () => {
    generation++;
    preference.removeEventListener("change", sync);
    teardown?.();
  };
}

export function HomePointerEffects() {
  const pathname = usePathname();

  useEffect(
    () => observePointerPreference(motion => motion.installPointerMotion(document.body)),
    [pathname],
  );
  return null;
}

export function MagneticInner({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const target = ref.current;
    const button = target?.closest<HTMLElement>("[data-magnetic]");
    if (!target || !button) return;
    return observePointerPreference(motion => motion.magnetize(button, target));
  }, []);

  return <span ref={ref} className="magnetic-inner">{children}</span>;
}
