"use client";

import type { ArchitectureNode } from "@/content/portfolio";
import { ProjectArchitecture } from "./project-architecture";

export function CaseArchitectureSection({ flow }: { flow: ArchitectureNode[] }) {
  function scrollToSection(title: string) {
    const id = `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    el.setAttribute("data-highlighted", "");
    window.setTimeout(() => el.removeAttribute("data-highlighted"), 1400);
  }

  return (
    <section className="case-architecture glass" aria-labelledby="case-arch-heading">
      <div className="panel-line">
        <div>
          <p className="label">System topology</p>
          <h2 id="case-arch-heading">Architecture flow</h2>
        </div>
        <span className="label teal">Select a layer to jump</span>
      </div>
      <ProjectArchitecture flow={flow} onSelectSection={scrollToSection} />
    </section>
  );
}
