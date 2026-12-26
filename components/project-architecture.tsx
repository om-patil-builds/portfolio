"use client";

import { useState } from "react";
import type { ArchitectureNode } from "@/content/portfolio";

export function ProjectArchitecture({
  flow,
  compact = false,
  onSelectSection,
}: {
  flow: ArchitectureNode[];
  compact?: boolean;
  onSelectSection?: (sectionTitle: string) => void;
}) {
  const [selected, setSelected] = useState(0);
  const current = flow[selected] ?? flow[0];
  if (!current) return null;

  function choose(index: number) {
    setSelected(index);
    const title = flow[index]?.sectionTitle;
    if (title && onSelectSection) {
      onSelectSection(title);
    }
  }

  return (
    <div className={`arch-flow${compact ? " is-compact" : ""}`}>
      <div className="arch-nodes" role="group" aria-label="Architecture flow">
        {flow.map((node, index) => (
          <div key={node.step} className="arch-node-item">
            <button
              type="button"
              className="arch-node"
              aria-pressed={selected === index}
              onClick={() => choose(index)}
            >
              <span className="arch-step">{String(index + 1).padStart(2, "0")} · {node.step}</span>
              <strong>{node.stack}</strong>
            </button>
            {index < flow.length - 1 && (
              <span className="arch-arrow" aria-hidden="true">→</span>
            )}
          </div>
        ))}
      </div>
      <div className="arch-detail inset" aria-live="polite">
        <div className="panel-line">
          <span className="label">{current.step}</span>
          <span className="label teal">{current.stack}</span>
        </div>
        <p>{current.detail}</p>
      </div>
    </div>
  );
}
