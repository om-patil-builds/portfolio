"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { skillGroups } from "@/content/portfolio";
import {
  getConnectedSkills,
  getSkillMeta,
  LAYER_LABELS,
  matchProjectEvidence,
  resolveCanonicalSkill,
  type StackLayerIndex,
} from "@/lib/skills-ecosystem";
import { TechnologyIcon, technologyStyle } from "./technology-icon";
import { EcosystemGraph } from "./ecosystem-graph";
import { SkillDetailPanel, type ProjectEvidence } from "./skill-inspector-parts";

const LAYER_ANCHOR_SKILLS: Record<StackLayerIndex, string> = {
  0: "React.js",
  1: "Node.js",
  2: "MongoDB",
};

function getRowEndIndex(index: number, total: number, columns: number): number {
  const rowEnd = Math.floor(index / columns) * columns + (columns - 1);
  return Math.min(total - 1, rowEnd);
}

function getTabLabel(title: string, totalCount: number): string {
  if (title === "All") return `All (${totalCount})`;
  if (title === "Backend & databases") return "Backend & Data";
  if (title === "Developer tools & AI") return "Tools & AI";
  return title.split(" ")[0];
}

export function Expertise({
  projects,
  headingClassName,
}: {
  projects: ProjectEvidence[];
  headingClassName?: string;
}) {
  const [domain, setDomain] = useState("All");
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [map, setMap] = useState(false);
  const [activeLayer, setActiveLayer] = useState<StackLayerIndex>(0);
  const [layerSyncActive, setLayerSyncActive] = useState(false);
  const [gridCols, setGridCols] = useState(4);
  const detailPanel = useRef<HTMLElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);

  const allSkills = useMemo(() => skillGroups.flatMap(g => g.skills), []);

  // Track responsive column count so the inline detail panel always opens cleanly under the active row.
  useEffect(() => {
    const narrowQuery = matchMedia("(max-width: 379px)");
    const mobileQuery = matchMedia("(max-width: 680px)");
    const tabletQuery = matchMedia("(max-width: 1079px)");

    function syncCols() {
      if (narrowQuery.matches) setGridCols(1);
      else if (mobileQuery.matches) setGridCols(2);
      else if (tabletQuery.matches) setGridCols(3);
      else setGridCols(4);
    }

    syncCols();
    narrowQuery.addEventListener("change", syncCols);
    mobileQuery.addEventListener("change", syncCols);
    tabletQuery.addEventListener("change", syncCols);
    return () => {
      narrowQuery.removeEventListener("change", syncCols);
      mobileQuery.removeEventListener("change", syncCols);
      tabletQuery.removeEventListener("change", syncCols);
    };
  }, []);

  // Support deep links (/?skill=MongoDB#stack) and in-page Command Palette skill jumps.
  useEffect(() => {
    const applySkill = (requested: string | null | undefined) => {
      if (!requested) return;
      const resolved = resolveCanonicalSkill(requested, allSkills);
      if (!resolved) return;
      setDomain("All");
      setLayerSyncActive(false);
      setActiveSkill(resolved);
      setActiveLayer(getSkillMeta(resolved).layer);
    };

    const params = new URLSearchParams(window.location.search);
    const frame = requestAnimationFrame(() => applySkill(params.get("skill")));

    const onSelectSkillEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ skill?: string }>).detail;
      applySkill(detail?.skill);
    };
    window.addEventListener("portfolio:select-skill", onSelectSkillEvent);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("portfolio:select-skill", onSelectSkillEvent);
    };
  }, [allSkills]);

  // Track cursor/touch position for Technical Skills card spotlights with clean restoration.
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const container = shell;

    const motionQuery = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
    const finePointerQuery = matchMedia("(hover: hover) and (pointer: fine)");
    const cleanupTimers = new WeakMap<HTMLElement, number>();
    const events = new AbortController();
    const { signal } = events;

    let litCard: HTMLElement | null = null;
    let pendingCard: HTMLElement | null = null;
    let pendingX = 0;
    let pendingY = 0;
    let frame = 0;

    function updateSpot(card: HTMLElement, clientX: number, clientY: number) {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
      card.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
      card.style.setProperty("--spot-y", `${y.toFixed(1)}px`);
    }

    function activateCard(card: HTMLElement, clientX: number, clientY: number) {
      const pendingTimer = cleanupTimers.get(card);
      if (pendingTimer !== undefined) {
        window.clearTimeout(pendingTimer);
        cleanupTimers.delete(card);
      }
      updateSpot(card, clientX, clientY);
      card.setAttribute("data-lit", "true");
      litCard = card;
    }

    function releaseCard(card: HTMLElement | null) {
      if (!card) return;
      if (litCard === card) litCard = null;
      card.removeAttribute("data-lit");
      const prevTimer = cleanupTimers.get(card);
      if (prevTimer !== undefined) window.clearTimeout(prevTimer);
      const timer = window.setTimeout(() => {
        cleanupTimers.delete(card);
        if (!card.hasAttribute("data-lit")) {
          card.style.removeProperty("--spot-x");
          card.style.removeProperty("--spot-y");
        }
      }, 220);
      cleanupTimers.set(card, timer);
    }

    function clearAll(immediate = false) {
      cancelAnimationFrame(frame);
      frame = 0;
      pendingCard = null;
      if (immediate) {
        for (const el of container.querySelectorAll<HTMLElement>("[data-lit]")) {
          const prevTimer = cleanupTimers.get(el);
          if (prevTimer !== undefined) {
            window.clearTimeout(prevTimer);
            cleanupTimers.delete(el);
          }
          el.removeAttribute("data-lit");
          el.style.removeProperty("--spot-x");
          el.style.removeProperty("--spot-y");
        }
        litCard = null;
        return;
      }
      releaseCard(litCard);
    }

    shell.addEventListener(
      "pointerover",
      event => {
        if (event.pointerType !== "mouse" || !motionQuery.matches || !finePointerQuery.matches) return;
        const card =
          event.target instanceof Element ? event.target.closest<HTMLElement>(".tech-tile, .eco-node") : null;
        if (litCard && litCard !== card) releaseCard(litCard);
        if (card && card !== litCard) activateCard(card, event.clientX, event.clientY);
      },
      { signal, passive: true },
    );

    shell.addEventListener(
      "pointermove",
      event => {
        if (event.pointerType !== "mouse" || !motionQuery.matches || !finePointerQuery.matches) return;
        const card =
          event.target instanceof Element ? event.target.closest<HTMLElement>(".tech-tile, .eco-node") : null;
        if (litCard && litCard !== card) releaseCard(litCard);
        if (!card) return;
        pendingCard = card;
        pendingX = event.clientX;
        pendingY = event.clientY;
        if (!frame) {
          frame = requestAnimationFrame(() => {
            frame = 0;
            if (!pendingCard?.isConnected) return;
            if (litCard && litCard !== pendingCard) releaseCard(litCard);
            activateCard(pendingCard, pendingX, pendingY);
          });
        }
      },
      { signal, passive: true },
    );

    shell.addEventListener(
      "pointerdown",
      event => {
        if (event.pointerType === "mouse" || !motionQuery.matches) return;
        const card =
          event.target instanceof Element ? event.target.closest<HTMLElement>(".tech-tile, .eco-node") : null;
        if (!card) return;
        if (litCard && litCard !== card) releaseCard(litCard);
        activateCard(card, event.clientX, event.clientY);
      },
      { signal, passive: true },
    );

    shell.addEventListener("pointerleave", () => clearAll(false), { signal });
    window.addEventListener(
      "pointerup",
      event => {
        if (event.pointerType !== "mouse") clearAll(false);
      },
      { signal, passive: true },
    );
    window.addEventListener("pointercancel", () => clearAll(false), { signal, passive: true });
    window.addEventListener("blur", () => clearAll(false), { signal });
    window.addEventListener("scroll", () => clearAll(false), { signal, passive: true });

    const syncPreference = () => {
      if (!motionQuery.matches) clearAll(true);
    };
    motionQuery.addEventListener("change", syncPreference, { signal });
    finePointerQuery.addEventListener("change", syncPreference, { signal });

    return () => {
      events.abort();
      clearAll(true);
    };
  }, []);

  const groups = useMemo(
    () => skillGroups.filter(group => domain === "All" || group.title === domain),
    [domain],
  );
  const activeGroup =
    (activeSkill && skillGroups.find(group => group.skills.includes(activeSkill))) ||
    skillGroups[0];
  const connectedSkills = useMemo(
    () => (activeSkill ? getConnectedSkills(activeSkill).filter(name => allSkills.includes(name)) : []),
    [activeSkill, allSkills],
  );
  const evidence = useMemo(
    () => (activeSkill ? matchProjectEvidence(activeSkill, projects) : []),
    [activeSkill, projects],
  );
  const count = allSkills.length;

  function revealSkill(nextSkill: string, scrollIntoView = false) {
    setActiveSkill(nextSkill);
    setActiveLayer(getSkillMeta(nextSkill).layer);
    setLayerSyncActive(false);

    if (domain !== "All" && !groups.some(g => g.skills.includes(nextSkill))) {
      setDomain("All");
    }

    if (scrollIntoView) {
      requestAnimationFrame(() => {
        detailPanel.current?.scrollIntoView({ block: "nearest" });
      });
    }
  }

  function closeDetail(restoreFocus = false) {
    setActiveSkill(null);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        document.getElementById("selected-skill")?.focus({ preventScroll: true });
      });
    }
  }

  function handleTileClick(name: string, keyboard: boolean) {
    if (activeSkill === name) {
      closeDetail(keyboard);
      return;
    }
    revealSkill(name, !keyboard);
  }

  function handleDetailKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      closeDetail(true);
    }
  }

  function handleLayerSelect(layer: StackLayerIndex) {
    setActiveLayer(layer);
    setLayerSyncActive(true);
    const anchor = LAYER_ANCHOR_SKILLS[layer];
    if ((!activeSkill || getSkillMeta(activeSkill).layer !== layer) && anchor) {
      setActiveSkill(anchor);
      if (domain !== "All" && !groups.some(g => g.skills.includes(anchor))) {
        setDomain("All");
      }
    }
  }

  return (
    <section
      id="stack"
      className={`section${headingClassName ? ` ${headingClassName}` : ""}`}
      tabIndex={-1}
      aria-labelledby="skills-heading"
    >
      <div className="head skills-head" data-reveal>
        <div className="skills-head-copy">
          <h2 id="skills-heading">
            Technical <span>skills</span>
          </h2>
          <p className="skills-lead">
            {count} production technologies across full-stack web, real-time voice, and cloud.
          </p>
        </div>
        <div className="switch" role="group" aria-label="Expertise view">
          <button type="button" aria-pressed={!map} onClick={() => setMap(false)}>
            Explorer
          </button>
          <button type="button" aria-pressed={map} onClick={() => setMap(true)}>
            Ecosystem map
          </button>
        </div>
      </div>

      <div className="explorer-shell" ref={shellRef}>
        <div className="skills-toolbar">
          <div className="tabs" id="groups" role="group" aria-label="Filter technical skills">
            {["All", ...skillGroups.map(g => g.title)].map(title => (
              <button
                key={title}
                type="button"
                aria-pressed={domain === title}
                onClick={() => {
                  setDomain(title);
                  const group = skillGroups.find(item => item.title === title);
                  if (group && activeSkill && !group.skills.includes(activeSkill)) {
                    setActiveSkill(null);
                    setLayerSyncActive(false);
                  }
                }}
              >
                {getTabLabel(title, count)}
              </button>
            ))}
          </div>

          <div className="explorer-toolbar-meta">
            {layerSyncActive ? (
              <button
                type="button"
                className="layer-filter-pill mono"
                onClick={() => setLayerSyncActive(false)}
                title="Clear layer highlight"
              >
                <span className="layer-dot" aria-hidden="true" />
                {LAYER_LABELS[activeLayer]} ×
              </button>
            ) : (
              !map && (
                <span className="explorer-hint mono">
                  {activeSkill ? `Inspecting ${activeSkill}` : "Select a skill to inspect"}
                </span>
              )
            )}
          </div>
        </div>

        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {activeSkill ? `Showing details, code sample, and project usage for ${activeSkill}.` : ""}
        </div>

        {map ? (
          <div key={`map-${domain}`} className="skills-stage-transition explorer-map-wrap">
            <EcosystemGraph
              groups={groups}
              selectedSkill={activeSkill}
              activeLayer={activeLayer}
              layerSyncActive={layerSyncActive}
              onSelectSkill={handleTileClick}
            />

            {activeSkill && (
              <aside
                ref={detailPanel}
                id="detail"
                className="skill-detail-panel is-below-map"
                aria-label={`${activeSkill} details`}
                tabIndex={-1}
                onKeyDown={handleDetailKeyDown}
              >
                <SkillDetailPanel
                  skill={activeSkill}
                  groupTitle={activeGroup.title}
                  activeLayer={activeLayer}
                  connectedSkills={connectedSkills}
                  evidence={evidence}
                  onSelectSkill={next => revealSkill(next, true)}
                  onLayerChange={handleLayerSelect}
                  onClose={() => closeDetail(false)}
                />
              </aside>
            )}
          </div>
        ) : (
          <div key={`grid-${domain}`} className="explorer-matrix skills-stage-transition">
            {groups.map((group, groupIndex) => {
              const activeIndex = activeSkill ? group.skills.indexOf(activeSkill) : -1;
              const drawerInsertAfter =
                activeIndex >= 0
                  ? getRowEndIndex(activeIndex, group.skills.length, gridCols)
                  : -1;

              return (
                <div className="discipline" key={group.title}>
                  <div className="discipline-head">
                    <span className="discipline-index mono">
                      {String(groupIndex + 1).padStart(2, "0")}
                    </span>
                    <h3>{group.title}</h3>
                    <span className="discipline-count mono">{group.skills.length}</span>
                  </div>
                  <div className="explorer-grid">
                    {group.skills.map((name, idx) => {
                      const meta = getSkillMeta(name);
                      const isSelected = activeSkill === name;
                      const isLayerMatch = layerSyncActive && meta.layer === activeLayer;

                      return (
                        <Fragment key={name}>
                          <div
                            className="skill-option"
                            style={{ "--stagger": Math.min(idx, 8) } as CSSProperties}
                          >
                            <button
                              type="button"
                              id={isSelected ? "selected-skill" : undefined}
                              className={`tech-tile${isLayerMatch ? " is-layer-match" : ""}`}
                              data-motion={meta.motion}
                              style={technologyStyle(name)}
                              onClick={event => handleTileClick(name, event.detail === 0)}
                              aria-expanded={isSelected}
                            >
                              <span className="tech-tile-logo" aria-hidden="true">
                                <TechnologyIcon name={name} />
                              </span>
                              <span className="tech-tile-meta">
                                <span className="skill-name">{name}</span>
                                <span className="tech-role">{meta.role}</span>
                              </span>
                              {isSelected && <span className="tech-active-dot" aria-hidden="true" />}
                            </button>
                          </div>

                          {drawerInsertAfter === idx && activeSkill && (
                            <aside
                              ref={detailPanel}
                              id="detail"
                              className="skill-detail-panel is-inline"
                              aria-label={`${activeSkill} details`}
                              tabIndex={-1}
                              onKeyDown={handleDetailKeyDown}
                            >
                              <SkillDetailPanel
                                skill={activeSkill}
                                groupTitle={group.title}
                                activeLayer={activeLayer}
                                connectedSkills={connectedSkills}
                                evidence={evidence}
                                onSelectSkill={next => revealSkill(next, true)}
                                onLayerChange={handleLayerSelect}
                                onClose={() => closeDetail(false)}
                              />
                            </aside>
                          )}
                        </Fragment>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
