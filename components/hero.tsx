import Image from "next/image";
import { education, experience, profile, projects, skillGroups } from "@/content/portfolio";
import { PortraitPanel, ReconstructButton } from "./portrait-panel";
import { SocialLinks } from "./social-link";
import { ProjectButton } from "./project-button";
import { PortraitDissolve } from "./portrait-dissolve";
import { HeroPrismStage } from "./hero-prism-stage";
import { CopyEmail } from "./contact-tools";

export function Hero() {
  const metrics = [[projects.length, "Featured projects"], [skillGroups.length, "Skill domains"], ["MERN", "Primary stack"]];
  return <section className="hero shell" id="home" aria-labelledby="name">
    <div className="hero-inner">
      <div className="hero-copy">
        <div className="hero-intro">
          <div className="actions"><span className="chip tint"><span className="symbol" aria-hidden="true">bolt</span> Full-stack developer &amp; freelancer</span><span className="label muted">{profile.location} · B.E. 2027</span></div>
          <h1 id="name">{profile.name}<br />{profile.role} &amp; Freelancer</h1>
          <p className="lead">{profile.introduction} {profile.bio[0]}</p>
          <div className="actions"><ProjectButton /><a className="button secondary" href={profile.resume} target="_blank" rel="noreferrer" data-magnetic><span className="magnetic-inner"><span className="symbol" aria-hidden="true">description</span> View résumé</span></a></div>
          <CopyEmail email={profile.email} />
          <div className="hero-links"><a href={profile.resume} download>Download résumé ↓</a><SocialLinks /></div>
        </div>
        <dl className="metrics">{metrics.map(([value,label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </div>
      <PortraitPanel modes={[
        { label: "Builder", title: "Currently // MERN Stack Intern at ARobiX", description: experience[0].contribution },
        { label: "Freelance", title: "Freelance // Web development", description: profile.bio[0] },
        { label: "Education", title: "In progress // B.E. Computer Engineering", description: `${education[0].institution} · ${education[0].dates}` },
      ]}>
        <div className="portrait-pane"><Image src={profile.portrait} alt={`Portrait of ${profile.name}`} fill sizes="(min-width: 1024px) 470px, 90vw" draggable={false} loading="eager" fetchPriority="high" /><PortraitDissolve /><ReconstructButton /><HeroPrismStage /></div>
      </PortraitPanel>
    </div>
  </section>;
}
