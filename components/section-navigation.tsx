"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { navigation } from "@/content/portfolio";

const sections = navigation.filter(item => item.href !== "/#contact");
export function SectionNavigation() {
  const pathname = usePathname();
  const [current, setCurrent] = useState("");
  useEffect(() => {
    if (pathname !== "/") return;
    const visible = sections.map(item => document.getElementById(item.href.slice(2)));
    let frame = 0;
    const update = () => {
      frame = 0;
      const latest = visible.filter(node => node && node.getBoundingClientRect().top <= 115).at(-1);
      setCurrent(latest?.id ?? "");
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); };
  }, [pathname]);
  return <nav className="nav-area" aria-label="Main navigation">{sections.map(item =>
    <a key={item.href} href={item.href} aria-current={pathname === "/" && item.href === `/#${current}` ? "location" : undefined}>{item.label}</a>)}</nav>;
}
