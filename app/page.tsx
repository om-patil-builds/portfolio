import Image from "next/image";
import { experience, profile, projects, skills } from "@/content/portfolio";
import { ProjectPreview } from "@/components/project";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(`${profile.name} — ${profile.role}`, `Explore ${profile.name}’s developer portfolio, technical stack and project case studies.`, "/", "/art/social.png");

export default function Home() {
  return <main id="main" tabIndex={-1} className="shell">
    <section className="hero" aria-labelledby="name">
      <div className="hero-copy"><p className="label marked">Developer portfolio</p>
        <h1 id="name">{profile.name}<span aria-hidden="true">.</span></h1>
        <p className="role">{profile.role}</p><p className="intro">{profile.introduction}</p>
        <div className="hero-actions"><a className="button" href="#work">View work <span aria-hidden="true">↓</span></a>
          <a className="text-link" href="#contact">Contact Om <span aria-hidden="true">↗</span></a></div>
      </div>
      <figure className="study">
        <div className="plot"><Image src="/art/knot.webp" width={900} height={811} sizes="(min-width: 1000px) 440px, (min-width: 680px) 40vw, 85vw" alt="Interlaced green wireframe of a trefoil knot."/></div>
        <figcaption><span>Fig. 01</span> Parametric knot study</figcaption>
      </figure>
    </section>
    <section id="work" className="section"><h2>Selected work<span className="accent">.</span></h2>
      {projects.map(project => <ProjectPreview key={project.slug} project={project}/>)}
    </section>
    <section id="stack" className="section split"><h2>Tech stack<span className="accent">.</span></h2>
      <dl className="rows">{skills.map(skill => <div key={skill.layer}><dt>{skill.layer}</dt><dd>{skill.tools}</dd></div>)}</dl>
    </section>
    {experience.length > 0 && <section id="experience" className="section split"><h2>Experience</h2><div>{experience.map(entry => <article key={entry.organization + entry.dates}><p className="label">{entry.dates}</p><h3>{entry.role}</h3><p>{entry.organization}</p><p>{entry.contribution}</p></article>)}</div></section>}
    {(profile.bio || profile.resume) && <section className="section split"><h2>About Om</h2><div><p>{profile.bio}</p>{profile.resume && <a className="text-link" href={profile.resume}>Download résumé</a>}</div></section>}
    <section id="contact" className="section split contact"><h2>Get in touch<span className="accent">.</span></h2>
      <div>{profile.email && <a className="text-link" href={`mailto:${profile.email}`}>{profile.email}</a>}
      {profile.profiles.map(item => <a key={item.href} href={item.href} className="text-link">{item.label}</a>)}
      {!profile.email && !profile.profiles.length && <p>Contact details coming soon.</p>}</div>
    </section>
  </main>;
}
