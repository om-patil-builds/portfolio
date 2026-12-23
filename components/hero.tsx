import Image from "next/image";
import { education, experience, profile, projects, skillGroups } from "@/content/portfolio";
import { PortraitPanel } from "./portrait-panel";
import { SocialLinks } from "./social-link";
import { ProjectButton } from "./project-button";
import { PortraitDissolve } from "./portrait-dissolve";
import { CopyEmail } from "./contact-tools";

export function Hero() {
  const metrics = [
    [`0${projects.length}`, "Featured projects"],
    [`0${skillGroups.length}`, "Skill domains"],
    ["MERN", "Primary stack"],
  ];

  return (
    <section className="hero shell" id="home" aria-labelledby="name">
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="hero-intro">
            <div className="hero-status">
              <span className="status-dot" aria-hidden="true" />
              <span className="label">{profile.location} · B.E. 2027 · Available for freelance</span>
            </div>
            <h1 id="name">
              <span className="hero-name">{profile.name}</span>
              <span className="hero-role">{profile.role} &amp; Freelancer</span>
            </h1>
            <p className="lead">{profile.introduction} {profile.bio[0]}</p>
            <div className="actions hero-ctas">
              <ProjectButton />
              <a className="button secondary" href={profile.resume} target="_blank" rel="noreferrer" data-magnetic>
                <span className="magnetic-inner"><span className="symbol" aria-hidden="true">description</span> View résumé</span>
              </a>
            </div>
            <div className="hero-meta-row">
              <CopyEmail email={profile.email} />
              <div className="hero-links"><a href={profile.resume} download>Download résumé ↓</a><SocialLinks /></div>
            </div>
          </div>
          <dl className="metrics">
            {metrics.map(([value, label]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>

        <PortraitPanel
          modes={[
            {
              label: "Builder",
              eyebrow: "Current Role",
              context: experience[0].dates,
              title: `${experience[0].role} · ${experience[0].organization}`,
              description: experience[0].contribution,
            },
            {
              label: "Freelance",
              eyebrow: "Client Engineering",
              context: "Full-Stack MERN",
              title: "Independent Web Development",
              description: profile.bio[0],
            },
            {
              label: "Education",
              eyebrow: "Degree Track",
              context: education[0].dates,
              title: education[0].qualification,
              description: education[0].institution,
            },
          ]}
        >
          <div className="portrait-stage">
            <div className="portrait-frame">
              <div className="portrait-pane">
                <div className="portrait-optics">
                  <Image
                    src={profile.portrait}
                    alt={`Portrait of ${profile.name}`}
                    fill
                    sizes="(min-width: 1024px) 460px, 88vw"
                    draggable={false}
                    loading="eager"
                    fetchPriority="high"
                  />
                  <PortraitDissolve />
                </div>
              </div>
            </div>
          </div>
        </PortraitPanel>
      </div>
    </section>
  );
}
