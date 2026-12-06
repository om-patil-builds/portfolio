import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/portfolio";

export function ProjectFigure({ project }: { project: Project }) {
  return <figure>
    <div className="preview-matte"><div className="preview-window">
      <div className="window-bar" aria-hidden="true"><i/><i/><i/></div>
      <Image src={project.image} alt={project.imageAlt} width={1200} height={648} sizes="(min-width: 1100px) 640px, (min-width: 760px) 52vw, 88vw"/>
    </div></div>
    <figcaption>{project.caption}</figcaption>
  </figure>;
}

export function ProjectPreview({ project }: { project: Project }) {
  return <article className="project-row">
    <div className="project-copy"><p className="label">{project.category}</p><h3><Link href={`/work/${project.slug}`}>{project.title}</Link></h3>
      <p>{project.summary}</p><ul className="tags" aria-label="Technologies">{project.technologies.map(tool => <li key={tool}>{tool}</li>)}</ul>
      <Link className="text-link" href={`/work/${project.slug}`}>Read case study <span aria-hidden="true">↗</span></Link>
    </div><ProjectFigure project={project}/>
  </article>;
}
