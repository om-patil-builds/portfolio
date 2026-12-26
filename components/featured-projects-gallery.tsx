"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { gsap } from "gsap";
import type { Project } from "@/content/portfolio";
import { ScrambleLabel, useNavScramble } from "./nav-scramble";
import { ProjectPreview, type GalleryLayoutMode } from "./project";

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

  useLayoutEffect(() => {
    const nav = indexRef.current;
    if (nav) positionUnderline(nav, nav.querySelector('button[aria-current="true"]'));
  }, [activeIndex]);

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
      mobileTween.current?.kill();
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
      mobileTween.current?.kill();
      desktopQuery.removeEventListener("change", sync);
      tabletQuery.removeEventListener("change", sync);
      motionQuery.removeEventListener("change", finishMotion);
    };
  }, []);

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

  function handleActivate(index: number) {
    if (layoutMode === "mobile") {
      const next = activeIndex === index ? -1 : index;
      animateMobileAccordion(next, true);
      return;
    }
    setActiveIndex(index);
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
    setActiveIndex(next);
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
    if (layoutMode === "mobile") animateMobileAccordion(next);
    else setActiveIndex(next);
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
                if (layoutMode === "mobile") {
                  animateMobileAccordion(i, true);
                  return;
                }
                setActiveIndex(i);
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
            onRailKeyDown={handleRailKeyDown}
          />
        ))}
      </div>
    </>
  );
}
