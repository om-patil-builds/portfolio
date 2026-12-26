"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { gsap } from "gsap";
import type { Project } from "@/content/portfolio";
import { ScrambleLabel, useNavScramble } from "./nav-scramble";
import { ProjectPreview, type GalleryLayoutMode } from "./project";

const HOVER_INTENT_MS = 100;
const SWITCH_COOLDOWN_MS = 460;
const SCROLL_SETTLE_MS = 120;
const DESKTOP_TRANSITION_MS = 560;

function shortProjectLabel(title: string): string {
  return title
    .replace("Real-Time ", "")
    .replace(" Platform", "")
    .replace(" — Retail & Wholesale E-Commerce", "");
}

function positionUnderline(nav: HTMLElement, target: HTMLElement | null, animate = true) {
  if (!target) {
    nav.removeAttribute("data-measured");
    return;
  }

  const bounds = nav.getBoundingClientRect();
  const button = target.getBoundingClientRect();
  nav.toggleAttribute("data-sliding", animate && nav.hasAttribute("data-measured"));
  nav.style.setProperty("--line-x", `${button.left - bounds.left}px`);
  nav.style.setProperty("--line-y", `${button.bottom - bounds.bottom}px`);
  nav.style.setProperty("--line-width", `${button.width}px`);
  nav.setAttribute("data-measured", "");
}

function restoreUnderline(nav: HTMLElement, animate = true) {
  const focused = nav.querySelector<HTMLButtonElement>("button:focus-visible");
  const selected = nav.querySelector<HTMLButtonElement>('button[aria-current="true"]');
  positionUnderline(nav, focused ?? selected, animate);
}

function ProjectIndexButton({
  project,
  index,
  active,
  onSelect,
  onKeyDown,
}: {
  project: Project;
  index: number;
  active: boolean;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const label = shortProjectLabel(project.title);
  const { liveRef, trigger } = useNavScramble(label);

  function highlight(button: HTMLButtonElement) {
    if (button.parentElement) positionUnderline(button.parentElement, button);
    trigger();
  }

  return (
    <button
      type="button"
      aria-current={active ? "true" : undefined}
      aria-controls={`preview-${project.slug}`}
      onPointerEnter={event => {
        if (event.pointerType !== "touch") highlight(event.currentTarget);
      }}
      onFocus={event => {
        if (event.currentTarget.matches(":focus-visible")) highlight(event.currentTarget);
      }}
      onKeyDown={onKeyDown}
      onClick={onSelect}
    >
      <span className="mono">0{index + 1}</span>
      <ScrambleLabel text={label} liveRef={liveRef} />
    </button>
  );
}

export function FeaturedProjectsGallery({ projects }: { projects: Project[] }) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [layoutMode, setLayoutMode] = useState<GalleryLayoutMode>("desktop");
  const [isMounted, setIsMounted] = useState(false);
  const galleryRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLElement>(null);
  const mobileTween = useRef<gsap.core.Tween | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const pendingHoverIndexRef = useRef<number | null>(null);
  const lastSwitchAtRef = useRef(0);
  const lastScrollAtRef = useRef(0);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const prevGalleryHeightRef = useRef<number | null>(null);
  const desktopHeightTimerRef = useRef<number | null>(null);

  const clearHoverIntent = useCallback((onlyIndex?: number) => {
    if (onlyIndex !== undefined && pendingHoverIndexRef.current !== onlyIndex) return;
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    pendingHoverIndexRef.current = null;
  }, []);

  const commitDesktopIndex = useCallback(
    (nextIndex: number) => {
      clearHoverIntent();
      if (activeIndexRef.current === nextIndex) return;
      lastSwitchAtRef.current = performance.now();
      if (layoutMode === "desktop" && galleryRef.current) {
        prevGalleryHeightRef.current = galleryRef.current.getBoundingClientRect().height;
      }
      setActiveIndex(nextIndex);
    },
    [clearHoverIntent, layoutMode],
  );

  useLayoutEffect(() => {
    activeIndexRef.current = activeIndex;
    const nav = indexRef.current;
    if (nav) positionUnderline(nav, nav.querySelector('button[aria-current="true"]'));
  }, [activeIndex]);

  useLayoutEffect(() => {
    const gallery = galleryRef.current;
    const fromHeight = prevGalleryHeightRef.current;
    prevGalleryHeightRef.current = null;
    if (!gallery || layoutMode !== "desktop" || fromHeight === null) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gallery.style.removeProperty("height");
      return;
    }

    if (desktopHeightTimerRef.current !== null) {
      window.clearTimeout(desktopHeightTimerRef.current);
      desktopHeightTimerRef.current = null;
    }

    const prevTransitionProperty = gallery.style.transitionProperty;
    gallery.style.transitionProperty = "grid-template-columns";
    gallery.style.height = "auto";
    const toHeight = gallery.getBoundingClientRect().height;

    if (Math.abs(toHeight - fromHeight) <= 0.5) {
      gallery.style.removeProperty("height");
      gallery.style.transitionProperty = prevTransitionProperty;
      return;
    }

    gallery.style.height = `${fromHeight}px`;
    void gallery.offsetHeight;
    gallery.style.transitionProperty = prevTransitionProperty;
    gallery.style.height = `${toHeight}px`;

    desktopHeightTimerRef.current = window.setTimeout(() => {
      desktopHeightTimerRef.current = null;
      gallery.style.removeProperty("height");
    }, DESKTOP_TRANSITION_MS + 20);
  }, [activeIndex, layoutMode]);

  useLayoutEffect(() => {
    const nav = indexRef.current;
    if (!nav) return;
    // Snap to the new geometry when fonts load or the index wraps onto two rows.
    const observer = new ResizeObserver(() => restoreUnderline(nav, false));
    observer.observe(nav);
    nav.querySelectorAll("button").forEach(button => observer.observe(button));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const desktopQuery = matchMedia("(min-width: 1024px)");
    const tabletQuery = matchMedia("(min-width: 768px) and (max-width: 1023px)");
    const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      clearHoverIntent();
      mobileTween.current?.kill();
      if (desktopHeightTimerRef.current !== null) {
        window.clearTimeout(desktopHeightTimerRef.current);
        desktopHeightTimerRef.current = null;
      }
      prevGalleryHeightRef.current = null;
      galleryRef.current?.style.removeProperty("height");
      const shells = galleryRef.current?.querySelectorAll<HTMLElement>(".panel-collapse-shell");
      if (shells) gsap.set(shells, { clearProps: "height" });

      if (desktopQuery.matches) {
        setLayoutMode("desktop");
        setActiveIndex(prev => (prev < 0 ? 0 : prev));
      } else if (tabletQuery.matches) {
        setLayoutMode("tablet");
        setActiveIndex(prev => (prev < 0 ? 0 : prev));
      } else {
        setLayoutMode("mobile");
      }
    };

    const finishMotion = () => mobileTween.current?.progress(1);

    const frame = requestAnimationFrame(() => {
      setIsMounted(true);
      sync();
    });

    desktopQuery.addEventListener("change", sync);
    tabletQuery.addEventListener("change", sync);
    motionQuery.addEventListener("change", finishMotion);
    return () => {
      cancelAnimationFrame(frame);
      clearHoverIntent();
      if (desktopHeightTimerRef.current !== null) {
        window.clearTimeout(desktopHeightTimerRef.current);
        desktopHeightTimerRef.current = null;
      }
      mobileTween.current?.kill();
      desktopQuery.removeEventListener("change", sync);
      tabletQuery.removeEventListener("change", sync);
      motionQuery.removeEventListener("change", finishMotion);
    };
  }, [clearHoverIntent]);

  useEffect(() => {
    const onPointerMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "mouse") {
        lastPointerRef.current = { x: event.clientX, y: event.clientY };
      }
    };
    const onScroll = () => {
      lastScrollAtRef.current = performance.now();
      clearHoverIntent();
    };
    const onWindowBlur = () => clearHoverIntent();
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") clearHoverIntent();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      clearHoverIntent();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", onWindowBlur);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [clearHoverIntent]);

  function animateMobileAccordion(nextIndex: number, revealHeader = false) {
    const container = galleryRef.current;
    if (!container) {
      setActiveIndex(nextIndex);
      return;
    }

    const shells = Array.from(container.querySelectorAll<HTMLElement>(".panel-collapse-shell"));
    const fromHeights = shells.map(shell => shell.getBoundingClientRect().height);
    const toHeights = shells.map((shell, idx) =>
      idx === nextIndex ? (shell.firstElementChild?.getBoundingClientRect().height ?? 0) : 0,
    );

    mobileTween.current?.kill();
    setActiveIndex(nextIndex);

    const trigger = revealHeader && nextIndex >= 0
      ? container.querySelectorAll<HTMLButtonElement>(".mobile-panel-trigger")[nextIndex]
      : null;
    const showHeader = () => {
      if (trigger?.getAttribute("aria-expanded") === "true" && trigger.offsetHeight) {
        trigger.scrollIntoView({ block: "nearest" });
      }
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(shells, { clearProps: "height" });
      if (trigger) requestAnimationFrame(showHeader);
      return;
    }

    const interaction = new AbortController();
    if (trigger) {
      for (const type of ["touchstart", "wheel", "keydown"]) {
        window.addEventListener(type, () => interaction.abort(), { passive: true, signal: interaction.signal });
      }
    }
    mobileTween.current = gsap.fromTo(
      shells,
      { height: i => fromHeights[i] },
      {
        height: i => toHeights[i],
        duration: 0.34,
        ease: "power3.inOut",
        onInterrupt: () => interaction.abort(),
        onComplete: () => {
          gsap.set(shells, { clearProps: "height" });
          mobileTween.current = null;
          if (!interaction.signal.aborted) showHeader();
          interaction.abort();
        },
      },
    );
  }

  function isDesktopHoverPointer(event: PointerEvent<HTMLElement>): boolean {
    return layoutMode === "desktop" && event.pointerType === "mouse" && event.buttons === 0;
  }

  function scheduleHoverActivate(index: number) {
    if (layoutMode !== "desktop" || index === activeIndex) {
      clearHoverIntent();
      return;
    }
    if (pendingHoverIndexRef.current === index && hoverTimerRef.current !== null) {
      return;
    }

    clearHoverIntent();
    pendingHoverIndexRef.current = index;
    const elapsed = performance.now() - lastSwitchAtRef.current;
    const delay = Math.max(HOVER_INTENT_MS, SWITCH_COOLDOWN_MS - elapsed);

    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      pendingHoverIndexRef.current = null;
      commitDesktopIndex(index);
    }, delay);
  }

  function handleCardHoverEnter(index: number, event: PointerEvent<HTMLElement>) {
    if (!isDesktopHoverPointer(event)) return;
    if (index === activeIndex) {
      clearHoverIntent();
      lastPointerRef.current = { x: event.clientX, y: event.clientY };
      return;
    }

    const prev = lastPointerRef.current;
    const samePoint =
      prev !== null &&
      prev.x === event.clientX &&
      prev.y === event.clientY &&
      (event.clientX !== 0 || event.clientY !== 0);
    if (samePoint) return;

    if (performance.now() - lastScrollAtRef.current < SCROLL_SETTLE_MS) return;

    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    scheduleHoverActivate(index);
  }

  function handleCardHoverMove(index: number, event: PointerEvent<HTMLElement>) {
    if (!isDesktopHoverPointer(event)) {
      clearHoverIntent(index);
      return;
    }
    if (index === activeIndex) return;

    const prev = lastPointerRef.current;
    const dx = prev ? event.clientX - prev.x : 0;
    const dy = prev ? event.clientY - prev.y : 0;
    if (prev !== null && dx === 0 && dy === 0) return;

    if (performance.now() - lastScrollAtRef.current < SCROLL_SETTLE_MS && Math.hypot(dx, dy) < 4) {
      return;
    }

    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    scheduleHoverActivate(index);
  }

  function handleCardHoverLeave(index: number) {
    clearHoverIntent(index);
  }

  function handleActivate(index: number) {
    clearHoverIntent();
    if (layoutMode === "mobile") {
      const next = activeIndex === index ? -1 : index;
      animateMobileAccordion(next, true);
      return;
    }
    commitDesktopIndex(index);
  }

  function focusIndexButton(index: number) {
    indexRef.current?.querySelectorAll("button")[index]?.focus();
  }

  function handleRailKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (layoutMode !== "desktop") return;
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % projects.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + projects.length) % projects.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = projects.length - 1;
    if (next < 0) return;

    event.preventDefault();
    commitDesktopIndex(next);
    focusIndexButton(next);
  }

  function handleIndexKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (index + 1) % projects.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (index - 1 + projects.length) % projects.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = projects.length - 1;
    }
    if (next < 0) return;

    event.preventDefault();
    clearHoverIntent();
    if (layoutMode === "mobile") animateMobileAccordion(next);
    else commitDesktopIndex(next);
    focusIndexButton(next);
  }

  return (
    <>
      <div className="head" data-reveal>
        <h2 id="projects-heading">
          Featured <span>projects</span>
        </h2>
        <nav
          ref={indexRef}
          className="index"
          aria-label="Selected projects"
          onPointerLeave={event => {
            if (event.pointerType !== "touch") restoreUnderline(event.currentTarget);
          }}
          onBlur={event => {
            const nav = event.currentTarget;
            if (!nav.contains(event.relatedTarget)) restoreUnderline(nav);
          }}
        >
          {projects.map((project, i) => (
            <ProjectIndexButton
              key={project.slug}
              project={project}
              index={i}
              active={activeIndex === i}
              onKeyDown={event => handleIndexKeyDown(event, i)}
              onSelect={() => {
                clearHoverIntent();
                if (layoutMode === "mobile") {
                  animateMobileAccordion(i, true);
                  return;
                }
                commitDesktopIndex(i);
                if (layoutMode === "desktop") return;

                const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
                document.getElementById(`preview-${project.slug}`)?.scrollIntoView({
                  behavior: reduced ? "instant" : "smooth",
                  block: "nearest",
                });
              }}
            />
          ))}
        </nav>
      </div>

      <div
        ref={galleryRef}
        className="hybrid-gallery"
        data-layout={layoutMode}
        data-active-index={activeIndex >= 0 ? activeIndex : 0}
        data-reveal
      >
        {projects.map((project, index) => (
          <ProjectPreview
            key={project.slug}
            project={project}
            index={index}
            isActive={activeIndex === index}
            layoutMode={layoutMode}
            isMounted={isMounted}
            onActivate={handleActivate}
            onHoverEnter={handleCardHoverEnter}
            onHoverMove={handleCardHoverMove}
            onHoverLeave={handleCardHoverLeave}
            onRailKeyDown={handleRailKeyDown}
          />
        ))}
      </div>
    </>
  );
}
