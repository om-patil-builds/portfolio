import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/portfolio";
import { ProjectReveal } from "./project-reveal";

export function ProjectFigure({ project, detailed = false }: { project: Project; detailed?: boolean }) {
  return (
    <figure>
      <div className="preview-matte">
        {!detailed && (
          <Link className="figure-link" href={`/work/${project.slug}`} tabIndex={-1}
            aria-label={`Read the ${project.title} case study`} />
        )}
        <div className="preview-window">
          <div className="window-bar" aria-hidden="true"><i/><i/><i/></div>
          <Image
            src={project.image}
            alt={project.imageAlt}
            loading={detailed ? "eager" : "lazy"}
            sizes={detailed ? "(min-width: 1000px) 780px, 82vw" : "(min-width: 1100px) 610px, (min-width: 701px) 45vw, 82vw"}
          />
        </div>
        {project.mobileImage && !detailed && (
          <div className="phone-frame">
            <Image src={project.mobileImage} sizes="(max-width: 700px) 20vw, 116px" alt="" />
          </div>
        )}
      </div>
      <figcaption>{project.caption}</figcaption>
    </figure>
  );
}

export function ProjectPreview({ project }: { project: Project }) {
  return (
    <ProjectReveal>
      <div className="project-copy">
        <p className="label">{project.category}</p>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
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
      <ProjectFigure project={project} />
    </ProjectReveal>
  );
}
