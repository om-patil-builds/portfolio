"use client";

import { useEffect } from "react";
import { useAnimate } from "motion/react-mini";

export function ThemeSwitch() {
  const [scope, animate] = useAnimate<HTMLButtonElement>();
  useEffect(() => {
    const preference = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("theme");
      } catch {}
      document.documentElement.dataset.theme =
        saved === "dark" || saved === "light" ? saved : preference.matches ? "dark" : "light";
    };
    sync();
    preference.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      preference.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void animate("svg", { rotate: [-18, 0], scale: [0.85, 1] }, { duration: 0.18, ease: "easeOut" });
    }
  }
  return (
    <button type="button" ref={scope} className="theme-switch" onClick={toggle}>
      <span className="light-only sr-only">Switch to dark theme</span>
      <span className="dark-only sr-only">Switch to light theme</span>
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <g className="dark-only">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </g>
        <path className="light-only" d="M20 15.2A8.7 8.7 0 0 1 8.8 4 8.8 8.8 0 1 0 20 15.2Z" />
      </svg>
    </button>
  );
}
