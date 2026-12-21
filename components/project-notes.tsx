"use client";

import { useState } from "react";

export function ProjectNotes({ summary, sections }: { summary: string; sections: { title: string; body: string }[] }) {
  const [details, setDetails] = useState(false);
  return <div className="project-notes"><div className="switcher" role="group" aria-label="Project notes">
    <button aria-pressed={!details} onClick={() => setDetails(false)}>Overview</button>
    <button aria-pressed={details} onClick={() => setDetails(true)}>Project details</button>
  </div>{details ? sections.map(section => <div key={section.title}><strong>{section.title}</strong><p>{section.body}</p></div>) : <p>{summary}</p>}</div>;
}
