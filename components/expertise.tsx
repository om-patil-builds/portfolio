"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { skillGroups } from "@/content/portfolio";
import {
  getConnectedSkills,
  getSkillMeta,
  LAYER_LABELS,
  matchProjectEvidence,
  resolveCanonicalSkill,
  type StackLayerIndex,
} from "@/lib/skills-ecosystem";
import { technologyStyle } from "./technology-icon";
import { EcosystemGraph } from "./ecosystem-graph";
import { StackConsole } from "./stack-console";
import { Arrow } from "./mark";

type ProjectEvidence = {
  title: string;
  slug: string;
  technologies: string[];
  sections?: { title: string; body: string }[];
};

const LAYER_ANCHOR_SKILLS: Record<StackLayerIndex, string> = {
  0: "React.js",
  1: "Node.js",
  2: "MongoDB",
};

export function Expertise({ projects }: { projects: ProjectEvidence[] }) {
  const [domain, setDomain] = useState("All");
  const [skill, setSkill] = useState(skillGroups[0].skills[0]);
  const [map, setMap] = useState(false);
  const [activeLayer, setActiveLayer] = useState<StackLayerIndex>(0);
  const [layerSyncActive, setLayerSyncActive] = useState(false);
  const inspector = useRef<HTMLElement>(null);

  const allSkills = useMemo(() => skillGroups.flatMap(g => g.skills), []);

  // Support deep links (/?skill=MongoDB#stack) and in-page Command Palette skill jumps
  useEffect(() => {
    const applySkill = (requested: string | null | undefined) => {
      if (!requested) return;
      const resolved = resolveCanonicalSkill(requested, allSkills);
      if (!resolved) return;
      setDomain("All");
      setLayerSyncActive(false);
      setSkill(resolved);
      setActiveLayer(getSkillMeta(resolved).layer);
      setMap(true);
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

  useEffect(() => {
    const panel = inspector.current;
    if (!panel) return;
    function checkSpace() {
      if (!panel) return;
      const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      panel.toggleAttribute("data-fits", panel.offsetHeight + header + 36 <= window.innerHeight);
    }
    const observer = new ResizeObserver(checkSpace);
    observer.observe(panel);
    window.addEventListener("resize", checkSpace);
    return () => {
      window.removeEventListener("resize", checkSpace);
      observer.disconnect();
    };
  }, []);

  const groups = useMemo(
    () => skillGroups.filter(group => domain === "All" || group.title === domain),
    [domain],
  );
  const activeGroup = skillGroups.find(group => group.skills.includes(skill)) ?? skillGroups[0];
  const meta = getSkillMeta(skill);
  const connectedSkills = useMemo(
    () => getConnectedSkills(skill).filter(name => allSkills.includes(name)),
    [skill, allSkills],
  );
  const evidence = useMemo(() => matchProjectEvidence(skill, projects), [skill, projects]);
  const count = allSkills.length;

  function inspectSkill(nextSkill: string, keyboard: boolean) {
    selectSkill(nextSkill);
    if (keyboard) return;
    requestAnimationFrame(() => {
      const panel = inspector.current;
      if (!panel) return;
      const top = panel.getBoundingClientRect().top;
      // Small displays may be too short for the sticky inspector.
      if (matchMedia("(max-width: 720px)").matches || top < 0) {
        panel.scrollIntoView({ block: "start" });
      }
    });
  }

  function selectSkill(nextSkill: string) {
    setSkill(nextSkill);
    setActiveLayer(getSkillMeta(nextSkill).layer);
    setLayerSyncActive(false);

    // Ensure the skill's group is visible if current domain filter excludes it
    if (domain !== "All" && !groups.some(g => g.skills.includes(nextSkill))) {
      setDomain("All");
    }
  }

  function handleLayerSelect(layer: StackLayerIndex) {
    setActiveLayer(layer);
    setLayerSyncActive(true);
    const anchor = LAYER_ANCHOR_SKILLS[layer];
    if (getSkillMeta(skill).layer !== layer && anchor) {
      setSkill(anchor);
      if (domain !== "All" && !groups.some(g => g.skills.includes(anchor))) {
        setDomain("All");
      }
    }
  }

  return (
    <section id="stack" className="section" tabIndex={-1} aria-labelledby="skills-heading">
      <div className="head" data-reveal>
        <h2 id="skills-heading">Technical skills</h2>
        <div className="switch" role="group" aria-label="Expertise view">
          <button type="button" aria-pressed={!map} onClick={() => setMap(false)}>
            List
          </button>
          <button type="button" aria-pressed={map} onClick={() => setMap(true)}>
            Ecosystem map
          </button>
        </div>
      </div>

      <div className="skill-layout">
        <div>
          <div className="tabs" id="groups" role="group" aria-label="Filter technical skills">
            {["All", ...skillGroups.map(g => g.title)].map(title => (
              <button
                key={title}
                type="button"
                aria-pressed={domain === title}
                onClick={() => {
                  setDomain(title);
                  const group = skillGroups.find(item => item.title === title);
                  if (group && !group.skills.includes(skill)) {
                    const first = group.skills[0];
                    setLayerSyncActive(false);
                    setSkill(first);
                    setActiveLayer(getSkillMeta(first).layer);
                  }
                }}
              >
                {title === "All"
                  ? `All (${count})`
                  : title === "Developer tools & AI"
                    ? "Tools & AI"
                    : title.split(" ")[0]}
              </button>
            ))}
          </div>
          {map ? (
            <EcosystemGraph
              groups={groups}
              selectedSkill={skill}
              activeLayer={activeLayer}
              layerSyncActive={layerSyncActive}
              onSelectSkill={inspectSkill}
            />
          ) : (
            <div className="matrix">
              {groups.map(group => (
                <div className="discipline" key={group.title}>
                  <h3>{group.title}</h3>
                  <div className="nodes" data-featured={group.skills.length === 7}>
                    {group.skills.map(name => {
                      const isLayerMatch =
                        layerSyncActive && getSkillMeta(name).layer === activeLayer;
                      return (
                        <div key={name} className="skill-option">
                          <button
                            type="button"
                            id={skill === name ? "selected-skill" : undefined}
                            className={`skill-cell${isLayerMatch ? " is-layer-match" : ""}`}
                            data-optics="skill"
                            style={technologyStyle(name)}
                            onClick={event => inspectSkill(name, event.detail === 0)}
                            aria-pressed={skill === name}
                          >
                            <span className="tech-face">
                              <span className="tech-logo" aria-hidden="true">
                                <span className="glyph" />
                              </span>
                              <span className="skill-name">{name}</span>
                              <span className="tech-role" aria-hidden="true">
                                {getSkillMeta(name).role}
                              </span>
                            </span>
                          </button>
                          {skill === name && (
                            <a className="skill-jump" href="#detail">
                              View details
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <aside
          ref={inspector}
          id="detail"
          className="inspector"
          aria-label="Selected technology"
          tabIndex={-1}
        >
          <a href="#selected-skill" className="skill-jump">
            Back to {skill}
          </a>
          <div>
            <div aria-live="polite" aria-atomic="true">
              <div key={skill} className="inspector-intro">
                <div
                  className="inspector-display"
                  style={technologyStyle(skill)}
                  data-optics="skill"
                >
                  <div className="panel-line mono">
                    <span>
                      {meta.role}
                      <span className="sr-only"> · {activeGroup.title}</span>
                    </span>
                    <span>{LAYER_LABELS[activeLayer]}</span>
                  </div>
                  <div className="projection" aria-hidden="true">
                    <svg viewBox="-200 -70 400 140" fill="none">
                      {[0, 1, 2, 3, 4].map(index => (
                        <ellipse
                          key={index}
                          rx={76 + index * 24}
                          ry={15 + index * 5}
                          cy={26}
                          transform="rotate(-9)"
                        />
                      ))}
                      <path d="M-184 55 184 -3" strokeDasharray="2 4" />
                      <circle cx="-147" cy="33" r="3" />
                      <circle cx="152" cy="-9" r="2" />
                    </svg>
                    <span className="glyph" />
                  </div>
                  <h3>{skill}</h3>
                </div>
                <p className="inspector-summary">{meta.summary}</p>
              </div>
            </div>

            {connectedSkills.length > 0 && (
              <div className="inspector-block">
                <h4 className="mono">Connected to</h4>
                <div className="links">
                  {connectedSkills.map(pair => (
                    <button
                      key={pair}
                      type="button"
                      className="chip inspector-chip"
                      onClick={() => {
                        selectSkill(pair);
                        inspector.current?.focus({ preventScroll: true });
                      }}
                    >
                      {pair}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {evidence.length > 0 && (
              <div className="inset inspector-evidence">
                <h4 className="mono">Featured work</h4>
                <div className="links">
                  {evidence.map(project => (
                    <Link key={project.slug} href={`/work/${project.slug}`}>
                      {project.title} <Arrow />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="inspector-console-block">
            <p className="sr-only">Stack console</p>
            <StackConsole activeLayer={activeLayer} onLayerChange={handleLayerSelect} />
          </div>
        </aside>
      </div>
    </section>
  );
}
