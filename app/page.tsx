import { type ReactNode } from "react";
import { SectionEntrances } from "@/components/section-entrances";
import { SocialLinks } from "@/components/social-link";
import { HomePointerEffects } from "@/components/home-pointer-effects";
import { Hero } from "@/components/hero";
import { ProjectPreview } from "@/components/project";
import { TechMark } from "@/components/tech-mark";
import { credentials, education, experience, profile, projects, stackLayers } from "@/content/portfolio";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(`${profile.name} — ${profile.role}`, `Explore ${profile.name}’s developer portfolio, MERN stack and project case studies.`, "/", "/art/social.png");

function SectionHeading({ lead, accent }: { lead: string; accent: string }) {
  return <h2 className="split-heading"><span>{lead}</span>{" "}<em>{accent}</em></h2>;
}

function CareerSection({ id, title, empty, children }: { id: string; title: string; empty: string; children?: ReactNode }) {
  return (
    <section id={id} className="career-row" aria-labelledby={`${id}-heading`}>
      <h2 data-reveal id={`${id}-heading`}>{title}</h2>
      <div data-reveal>{children || <p className="quiet">{empty}</p>}</div>
    </section>
  );
}

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <HomePointerEffects />
      <Hero />
      <SectionEntrances>
        <section id="work" className="section">
          <SectionHeading lead="Featured" accent="projects" />
          {projects.map(project => <ProjectPreview key={project.slug} project={project}/>)}
        </section>

        <section id="about" className="section split">
          <SectionHeading lead="About" accent="me" />
          <p className="about-copy" data-reveal>{profile.bio}</p>
        </section>
        <section id="stack" className="section">
          <SectionHeading lead="Technical" accent="skills" />
          <div className="skill-grid">
            {stackLayers.map(layer => (
              <article key={layer.layer} className="skill-group" data-reveal>
                <h3>{layer.layer}</h3>
                <ul>{layer.tools.map(tool => <li key={tool}><TechMark name={tool} />{tool}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>
        <div className="career">
          <CareerSection id="experience" title="Professional experience" empty="Work history hasn’t been published yet.">
            {experience.length > 0 && experience.map(entry => <article key={entry.organization + entry.dates}><p className="label">{entry.dates}</p><h3>{entry.role}</h3><p>{entry.organization}</p><p>{entry.contribution}</p></article>)}
          </CareerSection>
          <div className="qualifications">
            <CareerSection id="education" title="Education" empty="Education details haven’t been published yet.">
              {education.length > 0 && education.map(entry => <article key={entry.institution + entry.qualification}><h3>{entry.qualification}</h3><p>{entry.institution} · {entry.dates}</p></article>)}
            </CareerSection>
            <CareerSection id="achievements" title="Achievements and certifications" empty="Awards and credentials haven’t been published yet.">
              {credentials.length > 0 && credentials.map(entry => <article key={entry.title}><h3>{entry.href ? <a className="text-link" href={entry.href}>{entry.title}</a> : entry.title}</h3><p>{entry.issuer} · {entry.date}</p></article>)}
            </CareerSection>
          </div>
        </div>
        <section id="contact" className="section split contact">
          <SectionHeading lead="Get in" accent="touch" />
          <div><p>{profile.email ? "Get in touch about development opportunities." : "Find my work and public profile on GitHub."}</p>
            <div className="actions">
              {profile.email && <a href={`mailto:${profile.email}`} className="text-link">{profile.email}</a>}
              <SocialLinks />
            </div>
          </div>
        </section>
      </SectionEntrances>
    </main>
  );
}
