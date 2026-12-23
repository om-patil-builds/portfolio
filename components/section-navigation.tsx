"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { navigation } from "@/content/portfolio";


export function SectionNavigation() {
  const pathname = usePathname();
  const [current, setCurrent] = useState("");
  useEffect(() => {
    if (pathname !== "/") return;
    const visible = navigation.map(item => document.getElementById(item.href.slice(2)));
    let frame = 0;
    const update = () => {
      frame = 0;
      const latest = visible.filter(node => node && node.getBoundingClientRect().top <= 115).at(-1);
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setCurrent(bottom ? "contact" : latest?.id ?? "home");
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);
  return <nav className="nav-area" aria-label="Main navigation">{navigation.map(item =>
    <a key={item.href} href={item.href} className={item.href === "/#contact" ? "nav-cta" : undefined} aria-current={pathname === "/" && item.href === `/#${current}` ? "location" : undefined}>{item.label}{item.href === "/#contact" && <span aria-hidden="true">↗</span>}</a>)}</nav>;
}
