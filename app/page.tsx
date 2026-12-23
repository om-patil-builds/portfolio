import Link from "next/link";
import { SectionEntrances } from "@/components/section-entrances";
import { SocialLinks } from "@/components/social-link";
import { Hero } from "@/components/hero";
import { ProjectPreview } from "@/components/project";
import { Expertise } from "@/components/expertise";
import { CareerTimeline, type MilestoneItem } from "@/components/career-timeline";
import { CopyEmail, Inquiry } from "@/components/contact-tools";
import { award, education, experience, profile, projects, services } from "@/content/portfolio";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(`${profile.name} — ${profile.role}`, `Explore ${profile.name}’s developer portfolio, MERN stack and project case studies.`, "/", "/art/social.png");

function About() {
  const milestones: MilestoneItem[] = [
    ...experience.map(job => ({
      id: `exp-${job.organization}`,
      dates: job.dates,
      title: job.role,
      subtitle: job.organization,
      body: job.contribution,
      kind: "experience" as const,
    })),
    ...education.map(entry => ({
      id: `edu-${entry.institution}`,
      dates: entry.dates,
      title: entry.qualification,
      subtitle: profile.location,
      body: entry.institution,
      kind: "education" as const,
    })),
  ];

  return (
    <section id="about" className="section about" tabIndex={-1} aria-labelledby="about-heading">
      <div className="bio" data-reveal>
        <p className="label">01 / Background</p>
        <h2 id="about-heading">About <em>me</em></h2>
        <p className="lead">{profile.bio[0]}</p>
        <p>{profile.bio[1]}</p>
        <a className="text-link" href={profile.resume} target="_blank" rel="noreferrer">View résumé ↗</a>
      </div>
      <div>
        <p className="label">Experience &amp; education</p>
        <CareerTimeline items={milestones} />
      </div>
    </section>
  );
}

function Freelance() {
  return (
    <section id="freelance" className="section freelance" tabIndex={-1} aria-labelledby="services-heading">
      <div className="section-head">
        <div>
          <p className="label">02 / Services</p>
          <h2 id="services-heading">Freelance <em>web development</em></h2>
        </div>
        <a className="button primary" href="#contact">Discuss a project ↘</a>
      </div>
      <ol>
        {services.map(({name, detail, example, href}, i) => (
          <li key={name} data-reveal>
            <span className="label">0{i + 1}</span>
            <h3>{name}</h3>
            <p>{detail}</p>
            <Link href={href} className="text-link">{example} ↗</Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Awards() {
  return (
    <section id="achievements" className="section awards" tabIndex={-1} aria-labelledby="award-heading">
      <div>
        <p className="label">05 / Recognition</p>
        <h2 id="award-heading">Awards &amp; <em>achievements</em></h2>
      </div>
      <div className="award-entry" data-reveal>
        <div className="prize">
          <svg viewBox="0 0 200 150" aria-hidden="true" fill="currentColor">
            {[-1, 1].map(side => <g key={side} transform={`translate(100 0) scale(${side} 1)`}>
              <path fill="none" stroke="currentColor" strokeWidth="1.6" d="M8 140Q103 108 60 19"/>
              {Array.from({length: 8}, (_, i) =>
                <path key={i} transform={`rotate(${i * -13} -4 68)`} d="M40 123q4-16-3-27-6 13 3 27 19 3 29-8-17-2-29 8"/>
              )}
            </g>)}
          </svg>
          <span aria-hidden="true">1<sup>st</sup></span>
          <span className="sr-only">{award.result}</span>
        </div>
        <div>
          <p className="label">{award.event}</p>
          <h3>{award.title}</h3>
          <p>{award.contribution} {award.outcome}</p>
          <small>Organized by {award.organizer}</small>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="section contact" tabIndex={-1} aria-labelledby="contact-heading">
      <div className="contact-copy" data-reveal>
        <p className="label">06 / Contact</p>
        <h2 id="contact-heading">Let’s <em>talk.</em></h2>
        <p className="lead">Have a project in mind or a development role to discuss?</p>
        <div className="contact-links">
          <a href={profile.emailHref}>{profile.email}</a>
          <CopyEmail email={profile.email}/>
        </div>
        <a href={`tel:+91${profile.phone}`}>+91 {profile.phone}</a>
        <SocialLinks />
      </div>
      <Inquiry email={profile.email} />
    </section>
  );
}

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <SectionEntrances>
        <About />
        <Freelance />
        <Expertise projects={projects.map(({title, slug, technologies, sections}) => ({title, slug, technologies, sections}))} />
        <section id="work" className="section" tabIndex={-1} aria-labelledby="projects-heading">
          <div className="section-head">
            <div>
              <p className="label">04 / Portfolio</p>
              <h2 id="projects-heading">Featured <em>projects</em></h2>
            </div>
            <nav className="work-index" aria-label="Selected projects">
              {projects.map((project, i) => <a href={`#preview-${project.slug}`} key={project.slug}>
                0{i+1} {project.title} ↓
              </a>)}
            </nav>
          </div>
          <div className="project-gallery">
            {projects.map(project => <ProjectPreview key={project.slug} project={project} />)}
          </div>
        </section>
        <Awards />
        <Contact />
      </SectionEntrances>
    </main>
  );
}
