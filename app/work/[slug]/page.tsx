import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { CaseArchitectureSection } from "@/components/case-architecture-section";
import { MagneticInner } from "@/components/home-pointer-effects";
import { Arrow } from "@/components/mark";
import { ProjectFigure } from "@/components/project";
import { profile, projects, skillGroups } from "@/content/portfolio";
import { resolveCanonicalSkill } from "@/lib/skills-ecosystem";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

function findProject(slug: string) {
  return projects.find(project => project.slug === slug) ?? notFound();
}

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const project = findProject((await params).slug);
  return pageMetadata(
    `${project.title} — ${profile.name}`,
    project.summary,
    `/work/${project.slug}`,
    project.shareImage,
  );
}

export default async function CaseStudy({ params }: Props) {
  const project = findProject((await params).slug);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const allSkills = skillGroups.flatMap(group => group.skills);
  return (
    <main id="main" tabIndex={-1} className="shell case">
      <Link className="text-link" href="/#work">
        ← Selected work
      </Link>
      <p className="label marked">{project.category}</p>
      <ViewTransition name={`project-title-${project.slug}`} share="morph" default="none">
        <h1>{project.title}</h1>
      </ViewTransition>
      <p className="case-summary">{project.summary}</p>
      <ul className="tags" aria-label="Technologies">
        {project.technologies.map(tool => {
          const canonical = resolveCanonicalSkill(tool, allSkills);
          return (
            <li key={tool}>
              {canonical ? (
                <Link
                  href={`/?skill=${encodeURIComponent(canonical)}#stack`}
                  title={`Inspect ${canonical} in technical ecosystem`}
                >
                  {tool}
                </Link>
              ) : (
                tool
              )}
            </li>
          );
        })}
      </ul>
      <ProjectFigure project={project} detailed />
      <CaseArchitectureSection flow={project.architecture} pipelineKind={project.pipelineKind} />
      {project.sections.map(({ title, body }) => (
        <section
          key={title}
          id={`section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
          className="section split"
        >
          <h2>{title}</h2>
          <p>{body}</p>
        </section>
      ))}
      <div className="case-links">
        {project.links.map(link => (
          <a
            key={link.href}
            className={link.primary ? "button secondary" : "text-link"}
            href={link.href}
          >
            {link.label} <Arrow />
          </a>
        ))}
        <Link href="/#contact" className="button primary" data-magnetic>
          <MagneticInner>
            Contact Om <Arrow />
          </MagneticInner>
        </Link>
      </div>
      <Link href={`/work/${next.slug}`} className="next-case">
        <span className="label">Next case study</span>
        <strong>
          {next.title} <Arrow />
        </strong>
      </Link>
    </main>
  );
}
