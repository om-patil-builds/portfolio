import Image from "next/image";
import { profile } from "@/content/portfolio";
import { SocialLinks } from "./social-link";
import { ProjectButton } from "./project-button";
import { PortraitDissolve } from "./portrait-dissolve";

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="name">
      <div className="hero-inner shell">
        <div className="hero-copy">
          <p className="command">Developer portfolio</p>
          <h1 id="name">{profile.name}<span aria-hidden="true">.</span></h1>
          <p className="role">{profile.role} <span>&amp; Freelancer</span></p>
          <p className="intro">{profile.introduction}</p>
          <div className="hero-actions">
            <ProjectButton />
            <a className="button secondary" href={profile.resume} target="_blank" rel="noreferrer">
              View résumé <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <div className="hero-links">
            <a className="text-link" href={profile.resume} download>Download résumé <span aria-hidden="true">↓</span></a>
            <SocialLinks />
          </div>
        </div>
        <figure className="portrait-card">
          <div className="portrait-pane">
            <Image
              src={profile.portrait}
              alt={`Portrait of ${profile.name}`}
              fill
              unoptimized
              draggable={false}
              loading="eager"
              fetchPriority="high"
            />
            <PortraitDissolve />
          </div>
          <figcaption>{profile.location}</figcaption>
        </figure>
      </div>
    </section>
  );
}
