import { type ReactNode } from "react";
import { SectionEntrances } from "@/components/section-entrances";
import { SocialLinks } from "@/components/social-link";
import { Hero } from "@/components/hero";
import { ProjectPreview } from "@/components/project";
import { StackConsole } from "@/components/stack-console";
import { credentials, education, experience, profile, projects, skillGroups } from "@/content/portfolio";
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
      <Hero />
      <SectionEntrances>
        <section id="work" className="section">
          <div className="work-heading">
            <SectionHeading lead="Selected" accent="work" />
            <nav className="work-index" aria-label="Selected projects">
              {projects.map(project => (
                <a key={project.slug} href={`#preview-${project.slug}`}>
                  {project.title}<span aria-hidden="true">↓</span>
                </a>
              ))}
            </nav>
          </div>
          <div className="project-gallery">
            {projects.map(project => (
              <ProjectPreview key={project.slug} project={project} />
            ))}
          </div>
        </section>

        <section id="about" className="section about" aria-labelledby="about-title">
          <header className="about-heading">
            <p className="about-label">About me</p>
            <h2 id="about-title">{profile.name}</h2>
            <p className="about-location">{profile.location}</p>
          </header>
          <div className="about-story">
            <p className="about-lead">I’m a full-stack developer working on freelance web projects.</p>
            <div className="about-copy">
              {profile.bio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <div className="about-actions">
              <a className="button primary" href={profile.resume} download>
                Download CV <span aria-hidden="true">↓</span>
              </a>
              <a className="text-link" href="#contact">
                Get in touch <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
        <section id="stack" className="section">
          <div className="stack-heading">
            <SectionHeading lead="Technical" accent="skills" />
            <div className="stack-strip" data-reveal>
              <span className="stack-label">Stack console</span>
              <StackConsole />
            </div>
          </div>
          <div className="skill-grid">
            {skillGroups.map(({ title, skills }) => (
              <div key={title} className="skill-group" data-reveal>
                <div className="skill-print" aria-hidden="true"><i /><i /><i /><i /></div>
                <h3>{title}</h3>
                <ul role="list">{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
              </div>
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
        <section id="contact" className="section contact">
          <div className="contact-orbits" aria-hidden="true"><i /><i /><i /></div>
          <SectionHeading lead="Get in" accent="touch" />
          <div className="contact-details"><p>Get in touch about development opportunities.</p>
            <div className="actions">
              <a href={profile.emailHref} className="contact-method"><span className="contact-icon" aria-hidden="true">✉</span>Email<span className="contact-value">{profile.email}</span></a>
              <a href={`tel:${profile.phone}`} className="contact-method"><span className="contact-icon" aria-hidden="true">☎</span>Call<span className="contact-value">{profile.phone}</span></a>
              <SocialLinks />
            </div>
          </div>
        </section>
      </SectionEntrances>
    </main>
  );
}
