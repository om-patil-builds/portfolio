"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { navigation } from "@/content/portfolio";

import { MagneticInner } from "./home-pointer-effects";
import { Arrow } from "./mark";
import { ScrambleLabel, useNavScramble } from "./nav-scramble";
import { MobileNav } from "./mobile-nav";

function NavDestinationLink({
  href,
  label,
  isCurrent,
}: {
  href: string;
  label: string;
  isCurrent: boolean;
}) {
  const { liveRef, trigger } = useNavScramble(label);

  return (
    <a
      href={href}
      onPointerEnter={event => {
        if (event.pointerType !== "touch") trigger();
      }}
      onFocus={event => {
        if (event.currentTarget.matches(":focus-visible")) trigger();
      }}
      aria-current={isCurrent ? "location" : undefined}
    >
      <ScrambleLabel text={label} liveRef={liveRef} />
    </a>
  );
}

export function SectionNavigation({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [current, setCurrent] = useState("");
  useEffect(() => {
    if (pathname !== "/") return;
    const visible = navigation.map(item => document.getElementById(item.href.slice(2)));
    const header = document.querySelector(".header");
    let frame = 0;
    const update = () => {
      frame = 0;
      const threshold = (header?.getBoundingClientRect().bottom ?? 0) + 12;
      const latest = visible.filter(node => node && node.getBoundingClientRect().top <= threshold).at(-1);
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
  const ctaLabel = "Let’s talk";
  const { liveRef: contactLiveRef, trigger: triggerContact } = useNavScramble(ctaLabel);

  return (
    <>
      <nav className="nav-area" aria-label="Main navigation">
        {navigation.slice(0, -1).map(item => (
          <NavDestinationLink
            key={item.href}
            href={item.href}
            label={item.label}
            isCurrent={pathname === "/" && item.href === `/#${current}`}
          />
        ))}
      </nav>
      <div className="utilities">
        {children}
        <MobileNav current={current} />
        <a
          href={contact.href}
          className="nav-cta"
          data-magnetic
          onPointerEnter={event => {
            if (event.pointerType !== "touch") triggerContact();
          }}
          onFocus={event => {
            if (event.currentTarget.matches(":focus-visible")) triggerContact();
          }}
          aria-current={pathname === "/" && current === "contact" ? "location" : undefined}
        >
          <MagneticInner>
            <ScrambleLabel text={ctaLabel} liveRef={contactLiveRef} /> <Arrow />
          </MagneticInner>
        </a>
      </div>
    </>
  );
}
