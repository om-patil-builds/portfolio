import Link from "next/link";
import { ViewTransition } from "react";
import type { Project } from "@/content/portfolio";
import { Arrow } from "./mark";
import { ProjectNotes } from "./project-notes";
import { ProjectReveal } from "./project-reveal";
import { ProjectStage } from "./project-stage";
import { TechnologyIcon } from "./technology-icon";

function StackMark({ tool }: { tool: string }) {
  if (tool === "Google Places API") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    );
  }
  return <TechnologyIcon name={tool === "React" || tool === "Express" ? `${tool}.js` : tool} />;
}

export function ProjectFigure({
  project,
  detailed = false,
}: {
  project: Project;
  detailed?: boolean;
}) {
  return (
    <figure>
      <ViewTransition name={`project-figure-${project.slug}`} share="morph" default="none">
        <ProjectStage project={project} detailed={detailed} />
      </ViewTransition>
      <figcaption>{project.caption}</figcaption>
    </figure>
  );
}

export function ProjectPreview({ project, index }: { project: Project; index: number }) {
  const lead = index === 0;
  const href = `/work/${project.slug}`;
  return (
    <ProjectReveal id={`preview-${project.slug}`}>
      <ProjectFigure project={project} />
      <div className={lead ? "split geo-text" : "project-info"}>
        <div className="project-heading">
          <p className="mono">
            <span>0{index + 1}</span>
            {project.category}
          </p>
          <ViewTransition name={`project-title-${project.slug}`} share="morph" default="none">
            <h3>
              {lead ? (
                project.title
              ) : (
                <Link className="project-link" href={href}>
                  {project.title} <Arrow />
                </Link>
              )}
            </h3>
          </ViewTransition>
          {lead && (
            <Link className="line project-link" href={href}>
              Read case study <Arrow />
            </Link>
          )}
        </div>
        <div className="project-copy">
          <ProjectNotes
            summary={project.summary}
            sections={project.sections}
            architecture={project.architecture}
          />
          <ul className="project-stack" aria-label="Technologies">
            {project.technologies.map(tool => (
              <li key={tool}>
                <StackMark tool={tool} />
                {tool}
              </li>
            ))}
          </ul>
          <div className="project-destinations">
            {project.links.map(link => (
              <a key={link.href} href={link.href}>
                {link.label} <Arrow />
              </a>
            ))}
          </div>
        </div>
      </div>
    </ProjectReveal>
  );
}
