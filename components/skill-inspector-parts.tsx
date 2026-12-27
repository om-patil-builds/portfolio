"use client";

import Link from "next/link";
import { useState } from "react";
import { getSkillMeta, type StackLayerIndex } from "@/lib/skills-ecosystem";
import { TechnologyIcon, technologyStyle } from "./technology-icon";
import { StackConsole } from "./stack-console";
import { Arrow } from "./mark";

export type ProjectEvidence = {
  title: string;
  slug: string;
  technologies: string[];
  sections?: { title: string; body: string }[];
  architecture?: { step: string; stack: string; detail: string }[];
};

function SkillCodeBlock({ file, snippet }: { file: string; snippet: string }) {
  const [copied, setCopied] = useState(false);

  function copyCode() {
    if (!navigator.clipboard) return;
    void navigator.clipboard.writeText(snippet).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    });
  }

  return (
    <div className="skill-code-block">
      <div className="skill-code-head mono">
        <span>{file}</span>
        <button
          type="button"
          className="skill-copy-btn"
          onClick={copyCode}
          aria-label={`Copy ${file} snippet`}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="skill-code-pre">
        <code>{snippet}</code>
      </pre>
    </div>
  );
}

type DetailView = "Connections" | "Projects" | "Code sample";

export function SkillDetailPanel({
  skill,
  compact,
  activeLayer,
  connectedSkills,
  evidence,
  onSelectSkill,
  onLayerChange,
  onClose,
}: {
  skill: string;
  compact: boolean;
  activeLayer: StackLayerIndex;
  connectedSkills: string[];
  evidence: ProjectEvidence[];
  onSelectSkill: (nextSkill: string) => void;
  onLayerChange: (layer: StackLayerIndex) => void;
  onClose: () => void;
}) {
  const meta = getSkillMeta(skill);
  const [open, setOpen] = useState<DetailView | null>(compact ? null : "Connections");

  function toggle(label: DetailView, count?: number) {
    return (
      <button
        type="button"
        aria-expanded={open === label}
        onClick={event => {
          const panel = event.currentTarget.closest("aside");
          setOpen(open === label ? null : label);
          if (open !== label) {
            requestAnimationFrame(() => panel?.scrollIntoView({ block: "nearest" }));
          }
        }}
      >
        {label}{count !== undefined && ` (${count})`}
        <span aria-hidden="true">{open === label ? "−" : "+"}</span>
      </button>
    );
  }

  return (
    <div className="detail-panel-inner">
      <div className="detail-panel-bar">
        <div className="detail-title-row">
          <span className="detail-icon-badge" style={technologyStyle(skill)} aria-hidden="true">
            <TechnologyIcon name={skill} />
          </span>
          <div className="detail-title-copy">
            <h3>{skill}</h3>
            <span className="detail-role">{meta.role}</span>
          </div>
        </div>
        <StackConsole activeLayer={activeLayer} onLayerChange={onLayerChange} />
        <button
          type="button"
          className="detail-close-btn"
          onClick={onClose}
          aria-label={`Close ${skill} details`}
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      {!compact && <p className="detail-summary">{meta.summary}</p>}
      <div className="detail-actions">
        {toggle("Connections", connectedSkills.length)}
        {evidence.length > 0 && toggle("Projects", evidence.length)}
        {!compact && toggle("Code sample")}
      </div>
      {open === "Connections" && (
        <div className="detail-chips">
          {connectedSkills.map(pair => (
            <button
              key={pair}
              type="button"
              className="inspector-chip"
              style={technologyStyle(pair)}
              onClick={() => onSelectSkill(pair)}
            >
              <TechnologyIcon name={pair} />
              {pair}
            </button>
          ))}
        </div>
      )}
      {open === "Projects" && (
        <div className="evidence-list">
          {evidence.map(project => (
            <Link key={project.slug} href={`/work/${project.slug}`} className="evidence-item">
              {project.title}
              <Arrow />
            </Link>
          ))}
        </div>
      )}
      {!compact && open === "Code sample" && (
        <SkillCodeBlock file={meta.code.file} snippet={meta.code.snippet} />
      )}
    </div>
  );
}
