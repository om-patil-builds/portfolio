import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectFigure } from "@/components/project";
import { profile, projects } from "@/content/portfolio";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

function findProject(slug: string) {
  return projects.find(project => project.slug === slug) ?? notFound();
}

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const project = findProject((await params).slug);
  return pageMetadata(`${project.title} — ${profile.name}`, project.summary, `/work/${project.slug}`, project.shareImage);
}

export default async function CaseStudy({ params }: Props) {
  const project = findProject((await params).slug);
  return <main id="main" tabIndex={-1} className="shell case">
    <Link className="text-link" href="/#work">← Selected work</Link>
    <p className="label marked">{project.category}</p><h1>{project.title}</h1>
    <p className="case-summary">{project.summary}</p>
    <ul className="tags">{project.technologies.map(tool => <li key={tool}>{tool}</li>)}</ul>
    <ProjectFigure project={project}/>
    {[["Scope", project.scope], ["Engineering decision", project.decision], ["Result", project.result]].map(([title, body]) => <section key={title} className="section split"><h2>{title}</h2><p>{body}</p></section>)}
    <div className="case-links">{project.links.map(link => <a key={link.href} className="text-link" href={link.href}>{link.label} ↗</a>)}<Link href="/#contact" className="button">Contact Om ↗</Link></div>
  </main>;
}
