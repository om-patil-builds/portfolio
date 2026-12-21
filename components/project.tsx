import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/portfolio";
import { ProjectNotes } from "./project-notes";
import { ProjectReveal } from "./project-reveal";

export function ProjectFigure({ project, detailed = false }: {
  project: Project;
  detailed?: boolean;
}) {
  const sizes = detailed
    ? "(min-width: 1000px) 1024px, 82vw"
    : "(min-width: 1200px) 670px, (min-width: 761px) 50vw, 84vw";

  return (
    <figure>
      <div className="device-label"><span className="label muted">Project showcase</span><span className="chip">{project.mobileImage ? "Desktop + mobile" : "Desktop"}</span></div>
      <div className="preview-matte">
        {!detailed && (
          <Link className="figure-link" href={`/work/${project.slug}`} tabIndex={-1}
            aria-label={`Read the ${project.title} case study`} />
        )}
        <div className="preview-window">
          <div className="window-bar" aria-hidden="true"><i/><i/><i/><span>{project.title}</span></div>
          <Image
            src={project.image}
            alt={project.imageAlt}
            loading={detailed ? "eager" : "lazy"}
            sizes={sizes}
          />
        </div>
        {project.mobileImage && !detailed && (
          <div className="phone-frame">
            <Image src={project.mobileImage} sizes="(min-width: 761px) 128px, 17vw" alt="" />
          </div>
        )}
      </div>
      <figcaption>{project.caption}</figcaption>
    </figure>
  );
}

export function ProjectPreview({ project }: { project: Project }) {
  return (
    <ProjectReveal id={`preview-${project.slug}`}>
      <div className="project-heading">
        <p className="label">{project.category}</p>
        <h3>{project.title}</h3>
      </div>
      <ProjectFigure project={project} />
      <div className="project-copy">
        <ProjectNotes summary={project.summary} sections={project.sections} />
        <ul className="tags" aria-label="Technologies">
          {project.technologies.map(tool => <li key={tool}>{tool}</li>)}
        </ul>
        <Link className="text-link project-link" href={`/work/${project.slug}`}>
          Read case study<span className="sr-only"> on {project.title}</span>
          <span aria-hidden="true">↗</span>
        </Link>
        <div className="project-destinations">
          {project.links.map(link => <a key={link.href} href={link.href} className={link.primary ? "button secondary" : "text-link"}>{link.label} <span aria-hidden="true">↗</span></a>)}
        </div>
      </div>
    </ProjectReveal>
  );
}
