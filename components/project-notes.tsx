"use client";

import { useState } from "react";
import type { ArchitectureNode } from "@/content/portfolio";
import { ProjectArchitecture } from "./project-architecture";

export function ProjectNotes({
  summary,
  sections,
  architecture,
}: {
  summary: string;
  sections: { title: string; body: string }[];
  architecture: ArchitectureNode[];
}) {
  const [tab, setTab] = useState<"overview" | "details" | "architecture">("overview");

  return (
    <div className="project-notes">
      <div className="tabs" role="group" aria-label="Project notes">
        <button type="button" aria-pressed={tab === "overview"} onClick={() => setTab("overview")}>
          Overview
        </button>
        <button type="button" aria-pressed={tab === "details"} onClick={() => setTab("details")}>
          Project details
        </button>
        <button
          type="button"
          aria-pressed={tab === "architecture"}
          onClick={() => setTab("architecture")}
        >
          Architecture
        </button>
      </div>
      <div className="note-body" key={tab}>
        {tab === "overview" && <p>{summary}</p>}
        {tab === "details" &&
          sections.map(section => (
            <div key={section.title}>
              <strong>{section.title}</strong>
              <p>{section.body}</p>
            </div>
          ))}
        {tab === "architecture" && <ProjectArchitecture flow={architecture} compact />}
      </div>
    </div>
  );
}
