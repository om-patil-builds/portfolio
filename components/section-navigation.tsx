"use client";

import { useEffect, useState, type ReactNode, type PointerEvent } from "react";
import { usePathname } from "next/navigation";
import { navigation } from "@/content/portfolio";

import { MagneticInner } from "./home-pointer-effects";
import { Arrow } from "./mark";

function direction(event: PointerEvent<HTMLAnchorElement>) {
  const link = event.currentTarget;
  const rect = link.getBoundingClientRect();
  link.style.setProperty("--origin", event.clientX < rect.left + rect.width / 2 ? "left" : "right");
}

export function SectionNavigation({ children }: { children: ReactNode }) {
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
      setCurrent(bottom ? "contact" : (latest?.id ?? "home"));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);
  const contact = navigation[navigation.length - 1];
  return (
    <>
      <nav className="nav-area" aria-label="Main navigation">
        {navigation.slice(0, -1).map(item => (
          <a
            key={item.href}
            href={item.href}
            onPointerEnter={direction}
            onPointerLeave={direction}
            aria-current={pathname === "/" && item.href === `/#${current}` ? "location" : undefined}
          >
            {item.label}
          </a>
        ))}
      </nav>
      <div className="utilities">
        {children}
        <a
          href={contact.href}
          className="button ink nav-cta"
          data-magnetic
          aria-current={pathname === "/" && current === "contact" ? "location" : undefined}
        >
          <MagneticInner>
            {contact.label} <Arrow />
          </MagneticInner>
        </a>
      </div>
    </>
  );
}
