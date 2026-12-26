"use client";

import Link from "next/link";
import { useState } from "react";
import {
  getProjectUsageNote,
  getSkillMeta,
  LAYER_LABELS,
  type StackLayerIndex,
} from "@/lib/skills-ecosystem";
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

export function SkillDetailPanel({
  skill,
  groupTitle,
  activeLayer,
  connectedSkills,
  evidence,
  onSelectSkill,
  onLayerChange,
  onClose,
}: {
  skill: string;
  groupTitle: string;
  activeLayer: StackLayerIndex;
  connectedSkills: string[];
  evidence: ProjectEvidence[];
  onSelectSkill: (nextSkill: string) => void;
  onLayerChange: (layer: StackLayerIndex) => void;
  onClose: () => void;
}) {
  const meta = getSkillMeta(skill);

  return (
    <div className="detail-panel-inner" key={skill}>
      <div className="detail-panel-bar">
        <div className="detail-panel-eyebrow mono">
          <span>{groupTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="detail-layer-accent">{LAYER_LABELS[meta.layer]}</span>
        </div>
        <button
          type="button"
          className="detail-close-btn mono"
          onClick={onClose}
          aria-label={`Close ${skill} details`}
        >
          Close ×
        </button>
      </div>

      <div className="detail-panel-grid">
        <div className="detail-col-info">
          <div className="detail-title-row">
            <span className="detail-icon-badge" style={technologyStyle(skill)} aria-hidden="true">
              <TechnologyIcon name={skill} />
            </span>
            <div className="detail-title-copy">
              <h3>{skill}</h3>
              <span className="detail-role">{meta.role}</span>
            </div>
          </div>

          <p className="detail-summary">{meta.summary}</p>

          {connectedSkills.length > 0 && (
            <div className="detail-section">
              <h4 className="mono">Connected technologies</h4>
              <div className="detail-chips">
                {connectedSkills.map(pair => (
                  <button
                    key={pair}
                    type="button"
                    className="inspector-chip"
                    style={technologyStyle(pair)}
                    onClick={() => onSelectSkill(pair)}
                  >
                    <span className="chip-glyph" aria-hidden="true">
                      <TechnologyIcon name={pair} />
                    </span>
                    <span>{pair}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {evidence.length > 0 && (
            <div className="detail-section">
              <h4 className="mono">Project usage</h4>
              <div className="evidence-list">
                {evidence.map(project => {
                  const usage = getProjectUsageNote(skill, project);
                  return (
                    <Link key={project.slug} href={`/work/${project.slug}`} className="evidence-item">
                      <span className="evidence-item-head">
                        <strong>{project.title}</strong>
                        <Arrow />
                      </span>
                      {usage && <span className="evidence-item-note">{usage}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="detail-col-code">
          <div className="detail-section detail-code-wrap">
            <h4 className="mono">Implementation sample</h4>
            <SkillCodeBlock file={meta.code.file} snippet={meta.code.snippet} />
          </div>

          <div className="detail-layer-console">
            <span className="detail-console-label mono">Highlight layer</span>
            <StackConsole activeLayer={activeLayer} onLayerChange={onLayerChange} />
          </div>
        </div>
      </div>
    </div>
  );
}
