"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { gsap } from "gsap";
import { getConnectedSkills, getSkillMeta, LAYER_LABELS } from "@/lib/skills-ecosystem";
import { MagneticInner } from "./home-pointer-effects";
import { Arrow } from "./mark";
import { TechnologyIcon, technologyStyle } from "./technology-icon";
import styles from "./core-stack.module.css";

const tools = ["React.js", "Next.js", "TypeScript", "Node.js", "MongoDB", "Tailwind CSS"];
const motion = "(prefers-reduced-motion: no-preference) and (forced-colors: none)";

function selectSkill(skill: string) {
  window.dispatchEvent(new CustomEvent("portfolio:select-skill", { detail: { skill } }));
}

type Pin = { x: number; y: number };

function route(from: Pin, to: Pin, track: number) {
  const start = `M${from.x} ${from.y}`;
  if (from.x === to.x) return `${start}V${to.y}`;
  const radius = Math.min(5, Math.abs(track - from.y), Math.abs(track - to.y));
  const turn = Math.sign(to.x - from.x) * radius;
  return [
    start,
    `V${track - Math.sign(track - from.y) * radius}`,
    `Q${from.x} ${track} ${from.x + turn} ${track}`,
    `H${to.x - turn}`,
    `Q${to.x} ${track} ${to.x} ${track - Math.sign(track - to.y) * radius}`,
    `V${to.y}`,
  ].join(" ");
}

// Measure stationary links, never the spring-translated contents. The two-row
// layout shares a track in the space between rows, including vertical pairs.
function traceConnections(strip: HTMLElement, source: HTMLElement) {
  const svg = strip.querySelector("svg[data-flow]")!;
  const peers = strip.querySelectorAll<HTMLElement>("[data-connected]");
  const width = strip.clientWidth;
  const first = strip.querySelector<HTMLElement>("[data-tech]")!;
  const last = strip.querySelector<HTMLElement>("[data-tech]:last-of-type")!;
  const row = first.offsetTop + first.offsetHeight / 2;
  const stacked = last.offsetTop !== first.offsetTop;
  const track = stacked ? last.offsetTop : row + 31;
  const pin = (item: HTMLElement) => {
    const radius = item.querySelector<HTMLElement>(".glyph")!.offsetWidth / 2;
    const center = item.offsetTop + item.offsetHeight / 2;
    return {
      x: item.offsetLeft + radius,
      y: center + Math.sign(track - center) * (radius + (stacked ? 5 : 7)),
    };
  };
  const start = pin(source);
  const ends = Array.from(peers, pin);
  const traces = svg.querySelectorAll("g");
  const timeline = gsap.timeline({ paused: true });
  const routes = ends.map((end, index) => {
    const path = route(start, end, track);
    const pulse = traces[index].querySelector("path")!;
    const dot = traces[index].querySelector("circle")!;
    pulse.setAttribute("d", path);
    dot.setAttribute("cx", String(end.x));
    dot.setAttribute("cy", String(end.y));
    const duration = 0.32 + 0.46 * Math.abs(end.x - start.x) / width;
    // A whole route is one SVG unit. Rounding would skip every intermediate frame.
    timeline
      .to(pulse, { strokeDashoffset: -1.04, autoRound: false, duration, ease: "sine.inOut" }, 0)
      .to(dot, { attr: { r: 2 }, duration: 0.22, ease: "back.out(2)" }, duration - 0.1);
    return path;
  });
  svg.querySelector("path")!.setAttribute("d", routes.join(" "));
  return timeline.play();
}

export function CoreStack() {
  const root = useRef<HTMLDivElement>(null);
  const touchStart = useRef<number | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const connected = active ? getConnectedSkills(active) : [];
  const peers = tools.filter(name => connected.includes(name));

  useEffect(() => {
    function restore() {
      const skill = new URLSearchParams(location.search).get("skill");
      if (skill && location.hash === "#stack") selectSkill(skill);
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  useLayoutEffect(() => {
    const strip = root.current;
    const link = strip?.querySelector<HTMLElement>("[data-active]");
    if (!strip || !link) return;
    const tip = link.querySelector<HTMLElement>('[role="tooltip"]')!;
    const preference = matchMedia(motion);
    let flow: gsap.core.Timeline | undefined;

    const first = strip.querySelector<HTMLElement>("[data-tech]")!;
    const position = () => {
      const box = link.getBoundingClientRect();
      const center = box.left + box.width / 2;
      const margin = tip.offsetWidth / 2 + 12;
      const viewport = document.documentElement;
      const right = viewport.clientWidth - margin;
      const shift = Math.max(margin, Math.min(center, right)) - center;
      const above = box.top - parseFloat(getComputedStyle(viewport).scrollPaddingTop);
      const below = innerHeight - box.bottom;
      const needed = tip.offsetHeight + 12;
      const secondRow = link.offsetTop > first.offsetTop;
      tip.style.setProperty("--shift", shift + "px");
      tip.toggleAttribute("data-below", (secondRow && below >= needed) || (above < needed && below > above));
    };

    const draw = () => {
      flow?.revert();
      flow = preference.matches ? traceConnections(strip, link) : undefined;
      position();
    };

    const events = new AbortController();
    const { signal } = events;
    window.addEventListener("keydown", event => {
      if (event.key === "Escape") setActive(null);
    }, { signal });
    window.addEventListener("pointerdown", event => {
      if (!link.contains(event.target as Node)) setActive(null);
    }, { signal });
    window.addEventListener("scroll", position, { passive: true, signal });
    preference.addEventListener("change", draw, { signal });
    const resize = new ResizeObserver(draw);
    resize.observe(strip);
    position();
    return () => {
      events.abort();
      resize.disconnect();
      flow?.revert();
    };
  }, [active]);

  function open(event: MouseEvent<HTMLAnchorElement>, name: string) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const stack = document.getElementById("stack");
    if (!stack) return;
    event.preventDefault();
    // A quick tap follows the link. Holding and releasing leaves the preview open.
    const start = touchStart.current;
    touchStart.current = null;
    if (event.detail && start !== null && event.timeStamp - start >= 300) return;
    setActive(null);
    const href = event.currentTarget.href;
    if (location.href !== href) history.pushState(null, "", href);
    selectSkill(name);
    requestAnimationFrame(() => {
      // On phones the full map precedes the selected record.
      const detail = document.getElementById("detail");
      const target = detail && matchMedia("(max-width: 720px)").matches ? detail : stack;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div className={`ribbon ${styles.strip}`} ref={root}>
      <a href="#stack" className="mono">
        Core stack <Arrow />
      </a>
      {tools.map(name => {
        const meta = getSkillMeta(name);
        const id = "core-" + name.toLowerCase().replace(/[. ]/g, "-");
        return (
          <a
            key={name}
            href={`/?skill=${encodeURIComponent(name)}#stack`}
            className={styles.link}
            style={technologyStyle(name)}
            data-tech={name}
            data-magnetic
            data-optics="stack"
            data-active={active === name || undefined}
            data-connected={peers.includes(name) || undefined}
            aria-label={name}
            aria-describedby={id}
            onPointerEnter={event => {
              if (event.pointerType !== "touch") setActive(name);
            }}
            onPointerLeave={event => {
              if (event.pointerType !== "touch" && !event.currentTarget.matches(":focus-visible")) {
                setActive(null);
              }
            }}
            onPointerDown={event => {
              touchStart.current = event.pointerType === "touch" ? event.timeStamp : null;
              setActive(name);
            }}
            onPointerCancel={() => {
              touchStart.current = null;
              setActive(null);
            }}
            onFocus={event => {
              if (event.currentTarget.matches(":focus-visible")) setActive(name);
            }}
            onBlur={() => setActive(null)}
            onClick={event => open(event, name)}
          >
            <MagneticInner>
              <span className={styles.mark} aria-hidden="true">
                <TechnologyIcon name={name} />
                {name === "Node.js" && (
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M12 24 1.6 18V6L12 0l10.4 6v12Z" pathLength="1" />
                  </svg>
                )}
              </span>
              {name}
            </MagneticInner>
            <span role="tooltip" id={id} className={styles.tip}>
              <span className={styles.heading}>
                <strong>{meta.role}</strong>
                <span>{LAYER_LABELS[meta.layer]}</span>
              </span>
              <span>{meta.summary}</span>
              <span className={styles.action}>View in ecosystem <Arrow direction="down" /></span>
            </span>
          </a>
        );
      })}
      {active && (
        <svg key={active} className={styles.flow} data-flow aria-hidden="true" style={technologyStyle(active)}>
          <path />
          {peers.map(name => (
            <g key={name}>
              <path pathLength="1" />
              <circle r="0" />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
