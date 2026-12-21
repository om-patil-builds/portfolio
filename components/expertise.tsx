"use client";

import { useState } from "react";
import { skillGroups } from "@/content/portfolio";
import { StackConsole } from "./stack-console";

type ProjectEvidence = { title: string; slug: string; technologies: string[] };
export function Expertise({ projects }: { projects: ProjectEvidence[] }) {
  const [domain, setDomain] = useState("All");
  const [skill, setSkill] = useState(skillGroups[0].skills[0]);
  const [map, setMap] = useState(false);
  const groups = skillGroups.filter(group => domain === "All" || group.title === domain);
  const active = skillGroups.find(group => group.skills.includes(skill))!;
  const evidence = projects.filter(project => project.technologies.includes(skill === "React.js" ? "React" : skill));
  const count = skillGroups.reduce((total, group) => total + group.skills.length, 0);
  return <section id="stack" className="section">
    <p className="label">Expertise // Technology matrix</p><h2>Technical expertise</h2>
    <div className="skill-toolbar">
      <div className="switcher" role="group" aria-label="Filter technical skills">{["All", ...skillGroups.map(g => g.title)].map(title =>
        <button key={title} aria-pressed={domain === title} onClick={() => {
          setDomain(title);
          const group = skillGroups.find(item => item.title === title);
          if (group && !group.skills.includes(skill)) setSkill(group.skills[0]);
        }}>{title === "All" ? `All stack (${count})` : title}</button>)}</div>
      <div className="switcher" role="group" aria-label="Expertise view"><button aria-pressed={!map} onClick={() => setMap(false)}>Matrix grid</button><button aria-pressed={map} onClick={() => setMap(true)}>Ecosystem map</button></div>
    </div>
    <div className="expertise-layout"><div className={map ? "domain-map glass" : "matrix"}>
      {groups.map(group => <div className="domain" key={group.title}>
        {map && <h3>{group.title}</h3>}
        <div className="nodes">{group.skills.map(name =>
          <button className="skill-cell" key={name} onClick={() => setSkill(name)} aria-pressed={skill === name}>
            <small>{group.title}</small><strong>{name}</strong>
          </button>)}</div></div>)}</div>
      <aside className="inspector glass"><div aria-live="polite"><div className="panel-line"><span className="label">{active.title}</span><span className="label teal">Inspector</span></div>
        <h3>{skill}</h3>
        {evidence.length > 0 && <div className="inset"><p className="label">Featured work</p>{evidence.map(project => <a key={project.slug} href={`/work/${project.slug}`}>{project.title} ↗</a>)}</div>}
      </div><p className="label">Stack console</p><StackConsole /></aside>
    </div>
  </section>;
}
