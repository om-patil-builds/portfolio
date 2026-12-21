import { SectionEntrances } from "@/components/section-entrances";
import { SocialLinks } from "@/components/social-link";
import { Hero } from "@/components/hero";
import { ProjectPreview } from "@/components/project";
import { Expertise } from "@/components/expertise";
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
        <div><span className="symbol" aria-hidden="true">code</span><h3>Interfaces</h3><p>Responsive applications with React.js and Next.js.</p></div>
        <div><span className="symbol" aria-hidden="true">layers</span><h3>APIs</h3><p>REST APIs with Node.js and Express.js.</p></div>
        <div><span className="symbol" aria-hidden="true">hub</span><h3>Databases</h3><p>MongoDB and MySQL.</p></div>
      </div>
      <div className="actions"><a className="button secondary" href={profile.resume} download>Download CV ↓</a><a className="text-link" href="#contact">Get in touch ↗</a></div></div>
  </section>;
}

function Career() {
  return <section id="experience" className="section">
    <p className="label">Experience &amp; education</p><h2>Track record &amp; milestones</h2>
    <div className="career-grid">{experience.map(job =>
      <article key={job.organization}><p className="label teal">{job.dates}</p><h3>{job.role}</h3><small>{job.organization}</small><p>{job.contribution}</p></article>)}
      <div id="education">{education.map(entry => <article key={entry.institution}><p className="label teal">{entry.dates}</p><h3>{entry.qualification}</h3><small>{profile.location}</small><p>{entry.institution}</p></article>)}</div>
    </div>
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
    <About /><Expertise projects={projects.map(({title, slug, technologies}) => ({title, slug, technologies}))} /><Career />
    <section id="contact" className="section"><div className="contact glass">
      <div className="contact-copy"><div><p className="label">Contact // Opportunities</p><h2>Get in touch</h2><p className="lead">Get in touch about development opportunities.</p></div>
      <div className="contact-links"><SocialLinks /><a href={profile.emailHref}>{profile.email}</a><a href={`tel:+91${profile.phone}`}>{profile.phone}</a><CopyEmail email={profile.email}/></div></div>
      <Inquiry email={profile.email} /></div></section>
  </SectionEntrances></main>;
}
