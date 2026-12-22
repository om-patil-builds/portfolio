import Link from "next/link";
import { ViewTransition } from "react";
import type { Project } from "@/content/portfolio";
import { ProjectNotes } from "./project-notes";
import { ProjectReveal } from "./project-reveal";
import { ProjectStage } from "./project-stage";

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

export function ProjectPreview({ project }: { project: Project }) {
  return (
    <ProjectReveal id={`preview-${project.slug}`}>
      <div className="project-heading">
        <p className="label">{project.category}</p>
        <ViewTransition name={`project-title-${project.slug}`} share="morph" default="none">
          <h3>{project.title}</h3>
        </ViewTransition>
      </div>
      <ProjectFigure project={project} />
      <div className="project-copy">
        <ProjectNotes
          summary={project.summary}
          sections={project.sections}
          architecture={project.architecture}
        />
        <ul className="tags" aria-label="Technologies">
          {project.technologies.map(tool => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
        <Link className="text-link project-link" href={`/work/${project.slug}`}>
          Read case study<span className="sr-only"> on {project.title}</span>
          <span aria-hidden="true">↗</span>
        </Link>
        <div className="project-destinations">
          {project.links.map(link => (
            <a key={link.href} href={link.href} className={link.primary ? "button secondary" : "text-link"}>
              {link.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </ProjectReveal>
  );
}
