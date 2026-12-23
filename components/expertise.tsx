"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { skillGroups } from "@/content/portfolio";
import {
  getConnectedSkills,
  getSkillMeta,
  LAYER_LABELS,
  matchProjectEvidence,
  resolveCanonicalSkill,
  type StackLayerIndex,
} from "@/lib/skills-ecosystem";
import { EcosystemGraph } from "./ecosystem-graph";
import { StackConsole } from "./stack-console";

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

  const groups = skillGroups.filter(group => domain === "All" || group.title === domain);
  const activeGroup = skillGroups.find(group => group.skills.includes(skill)) ?? skillGroups[0];
  const meta = getSkillMeta(skill);
  const connectedSkills = useMemo(
    () => getConnectedSkills(skill).filter(name => allSkills.includes(name)),
    [skill, allSkills],
  );
  const evidence = useMemo(() => matchProjectEvidence(skill, projects), [skill, projects]);
  const count = allSkills.length;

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
      <p className="label">03 / Toolkit</p>
      <h2 id="skills-heading">Technical <em>skills</em></h2>
      <div className="skill-toolbar">
        <div className="switcher" role="group" aria-label="Filter technical skills">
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
              {title === "All" ? `All (${count})` : title === "Developer tools & AI" ? "Tools & AI" : title.split(" ")[0]}
            </button>
          ))}
        </div>
        <div className="switcher" role="group" aria-label="Expertise view">
          <button type="button" aria-pressed={!map} onClick={() => setMap(false)}>
            List
          </button>
          <button type="button" aria-pressed={map} onClick={() => setMap(true)}>
            Ecosystem map
          </button>
        </div>
      </div>

      <div className="expertise-layout">
        {map ? (
          <EcosystemGraph
            groups={groups}
            selectedSkill={skill}
            activeLayer={activeLayer}
            layerSyncActive={layerSyncActive}
            onSelectSkill={selectSkill}
          />
        ) : (
          <div className="matrix">
            {groups.map(group => (
              <div className="domain" key={group.title}>
                <h3>{group.title}</h3>
                <div className="nodes">
                  {group.skills.map(name => {
                    const isLayerMatch = layerSyncActive && getSkillMeta(name).layer === activeLayer;
                    return (
                      <button
                        type="button"
                        className={`skill-cell${isLayerMatch ? " is-layer-match" : ""}`}
                        key={name}
                        onClick={() => selectSkill(name)}
                        aria-pressed={skill === name}
                      >
                        <strong>{name}</strong>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <aside className="inspector glass">
          <div aria-live="polite">
            <div className="panel-line">
              <span className="label">{activeGroup.title}</span>
              <span className="label teal">{LAYER_LABELS[activeLayer]}</span>
            </div>
            <h3>{skill}</h3>
            <p className="inspector-summary">{meta.summary}</p>

            {connectedSkills.length > 0 && (
              <div className="inspector-block">
                <p className="label muted">Connected in stack</p>
                <div className="inspector-chips">
                  {connectedSkills.map(pair => (
                    <button
                      key={pair}
                      type="button"
                      className="chip inspector-chip"
                      onClick={() => selectSkill(pair)}
                    >
                      {pair}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {evidence.length > 0 && (
              <div className="inset inspector-evidence">
                <p className="label">Featured work</p>
                {evidence.map(project => (
                  <Link key={project.slug} href={`/work/${project.slug}`}>
                    {project.title} ↗
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="inspector-console-block">
            <p className="label">Stack console</p>
            <StackConsole activeLayer={activeLayer} onLayerChange={handleLayerSelect} />
          </div>
        </aside>
      </div>
    </section>
  );
}
