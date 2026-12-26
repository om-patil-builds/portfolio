"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { navigation } from "@/content/portfolio";
import { ScrambleLabel, useNavScramble } from "./nav-scramble";

function DiagonalArrow() {
  return (
    <svg
      className="mobile-nav-arrow"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

function MobileNavItem({
  href,
  label,
  isCurrent,
  index,
  onSelect,
}: {
  href: string;
  label: string;
  isCurrent: boolean;
  index: number;
  onSelect: (href: string) => void;
}) {
  const { liveRef, trigger } = useNavScramble(label);

  return (
    <motion.div
      className="mobile-nav-row"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: 0.03 + index * 0.028, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={href}
        className="mobile-nav-link"
        aria-current={isCurrent ? "location" : undefined}
        onPointerEnter={event => {
          if (event.pointerType !== "touch") trigger();
        }}
        onFocus={event => {
          if (event.currentTarget.matches(":focus-visible")) trigger();
        }}
        onClick={event => {
          if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onSelect(href);
        }}
      >
        <ScrambleLabel text={label} liveRef={liveRef} />
        <DiagonalArrow />
      </Link>
    </motion.div>
  );
}

export function MobileNav({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const ctaLabel = "Let's Connect";
  const { liveRef: ctaLiveRef, trigger: triggerCta } = useNavScramble(ctaLabel);

  useEffect(() => {
    const desktop = matchMedia("(min-width: 921px)");
    const onViewportChange = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", onViewportChange);
    return () => desktop.removeEventListener("change", onViewportChange);
  }, []);

  useEffect(() => {
    const toggle = toggleRef.current;
    const links = panelRef.current?.querySelectorAll<HTMLAnchorElement>("a[href]");
    if (!open || !toggle || !links?.length) return;

    const first = links[0];
    const last = links[links.length - 1];
    first.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.focus({ preventScroll: true });
      } else if (event.key === "Tab") {
        const active = document.activeElement;
        if (active === toggle || (event.shiftKey ? active === first : active === last)) {
          event.preventDefault();
          if (active === toggle) (event.shiftKey ? last : first).focus();
          else toggle.focus({ preventScroll: true });
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function handleSelect(href: string) {
    setOpen(false);
    const motionBehavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

    if (pathname === "/" && href.startsWith("/#")) {
      const targetId = href.slice(2);
      const target = document.getElementById(targetId);
      if (target) {
        window.history.pushState(null, "", href);
        requestAnimationFrame(() => {
          target.focus({ preventScroll: true });
          target.scrollIntoView({ behavior: motionBehavior, block: "start" });
        });
        return;
      }
    }
    router.push(href);
  }

  const portalContent = (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="mobile-nav-scrim"
              className="mobile-nav-scrim"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={() => {
                setOpen(false);
                toggleRef.current?.focus({ preventScroll: true });
              }}
            />
            <motion.nav
              key="mobile-nav-panel"
              ref={panelRef}
              id="mobile-nav-panel"
              className="mobile-nav-panel"
              data-lenis-prevent
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -12, scale: 0.975 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mobile-nav-list">
                {navigation.slice(0, -1).map((item, index) => (
                  <MobileNavItem
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    isCurrent={pathname === "/" && item.href === `/#${current}`}
                    index={index}
                    onSelect={handleSelect}
                  />
                ))}
              </div>

              <Link
                href="/#contact"
                className="mobile-nav-cta"
                onPointerEnter={event => {
                  if (event.pointerType !== "touch") triggerCta();
                }}
                onFocus={event => {
                  if (event.currentTarget.matches(":focus-visible")) triggerCta();
                }}
                onClick={event => {
                  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  handleSelect("/#contact");
                }}
              >
                <ScrambleLabel text={ctaLabel} liveRef={ctaLiveRef} />
                <DiagonalArrow />
              </Link>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </MotionConfig>
  );

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        className="mobile-menu-toggle"
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen(prev => !prev)}
      >
        <span className={`mobile-menu-label${open ? " is-close" : ""}`}>
          {open ? "Close" : "Menu"}
        </span>
        <span className="mobile-menu-icon" aria-hidden="true">
          {open ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
          )}
        </span>
      </button>
      {isClient ? createPortal(portalContent, document.body) : null}
    </>
  );
}
