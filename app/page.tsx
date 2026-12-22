import { SectionEntrances } from "@/components/section-entrances";
import { SocialLinks } from "@/components/social-link";
import { Hero } from "@/components/hero";
import { ProjectPreview } from "@/components/project";
import { Expertise } from "@/components/expertise";
import { CareerTimeline, type MilestoneItem } from "@/components/career-timeline";
import { CopyEmail, Inquiry } from "@/components/contact-tools";
import { credentials, education, experience, profile, projects } from "@/content/portfolio";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(`${profile.name} — ${profile.role}`, `Explore ${profile.name}’s developer portfolio, MERN stack and project case studies.`, "/", "/art/social.png");

function About() {
  return <section id="about" className="section about" aria-labelledby="about-heading">
    <div><p className="label">About me // Nashik</p><h2 id="about-heading">About {profile.name}</h2>
      <p className="lead">I’m a full-stack developer working on freelance web projects.</p></div>
    <div><p className="lead">{profile.bio[0]}</p>
      <p>{profile.bio[1]}</p>
      <div className="about-domains">
        <div data-reveal><span className="symbol" aria-hidden="true">code</span><h3>Interfaces</h3><p>Responsive applications with React.js and Next.js.</p></div>
        <div data-reveal><span className="symbol" aria-hidden="true">layers</span><h3>APIs</h3><p>REST APIs with Node.js and Express.js.</p></div>
        <div data-reveal><span className="symbol" aria-hidden="true">hub</span><h3>Databases</h3><p>MongoDB and MySQL.</p></div>
      </div>
      <div className="actions"><a className="button secondary" href={profile.resume} download data-magnetic><span className="magnetic-inner">Download CV ↓</span></a><a className="text-link" href="#contact">Get in touch ↗</a></div></div>
  </section>;
}

function Career() {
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

  return <section id="experience" className="section">
    <p className="label">Experience &amp; education</p><h2>Track record &amp; milestones</h2>
    <CareerTimeline items={milestones} />
    <div id="achievements" className="credentials"><h3>Achievements and certifications</h3>
      {credentials.length ? credentials.map(item => <p key={item.title}>{item.href ? <a href={item.href}>{item.title}</a> : item.title} · {item.issuer} · {item.date}</p>) : <p>Awards and credentials haven’t been published yet.</p>}</div>
  </section>;
}

export default function Home() {
  return <main id="main" tabIndex={-1}><Hero /><SectionEntrances>
    <section id="work" className="section">
      <div className="section-head"><div><p className="label">Portfolio // Selected work</p><h2>Featured projects</h2></div>
        <nav className="work-index" aria-label="Selected projects">{projects.map(project => <a href={`#preview-${project.slug}`} key={project.slug}>{project.title} ↓</a>)}</nav></div>
      <div className="project-gallery">{projects.map(project => <ProjectPreview key={project.slug} project={project} />)}</div>
    </section>
    <About /><Expertise projects={projects.map(({title, slug, technologies, sections}) => ({title, slug, technologies, sections}))} /><Career />
    <section id="contact" className="section"><div className="contact glass" data-reveal>
      <div className="contact-copy"><div><p className="label">Contact // Opportunities</p><h2>Get in touch</h2><p className="lead">Get in touch about development opportunities.</p></div>
      <div className="contact-links"><SocialLinks /><a href={profile.emailHref}>{profile.email}</a><a href={`tel:+91${profile.phone}`}>{profile.phone}</a><CopyEmail email={profile.email}/></div></div>
      <Inquiry email={profile.email} /></div></section>
  </SectionEntrances></main>;
}
