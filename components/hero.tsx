import Image from "next/image";
import { profile } from "@/content/portfolio";
import { PortraitPanel } from "./portrait-panel";
import { SocialLinks } from "./social-link";
import { PortraitDissolve } from "./portrait-dissolve";
import { Mark } from "./mark";

const tools = [
  ["react", "React.js"], ["nextdotjs", "Next.js"], ["typescript", "TypeScript"],
  ["nodedotjs", "Node.js"], ["mongodb", "MongoDB"], ["tailwindcss", "Tailwind CSS"],
];

export function Hero() {
  return (
    <section className="hero shell" id="home" tabIndex={-1} aria-labelledby="name">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-status label"><span className="status-dot" />Available for freelance</p>
          <h1 id="name">{profile.name}<span>.</span></h1>
          <p className="hero-role">{profile.role} <em>&amp; Freelancer</em></p>
          <p className="lead">{profile.introduction}</p>
          <div className="actions hero-ctas">
            <a className="button primary" href="#work" data-magnetic>
              <span className="magnetic-inner">View projects <span aria-hidden="true">↓</span></span>
            </a>
            <a className="button secondary" href={profile.resume} download data-magnetic>
              <span className="magnetic-inner">Résumé
                <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
                  <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
                </svg>
              </span>
            </a>
          </div>
          <div className="hero-meta">
            <SocialLinks />
            <span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.6"/>
              </svg>
              {profile.location}
            </span>
          </div>
        </div>
        <PortraitPanel>
          <div className="portrait-pane">
            <Image src={profile.portrait} alt={`Portrait of ${profile.name}`} fill
              sizes="(min-width: 1200px) 475px, (min-width: 760px) 40vw, 90vw"
              draggable={false} loading="eager" fetchPriority="high" />
            <PortraitDissolve />
          </div>
          <Mark />
          <a className="explore" href="#about" aria-label="Scroll to explore • About me •">
            <svg viewBox="0 0 110 110" aria-hidden="true">
              <defs><path id="loop" d="M55 55m-41 0a41 41 0 1 1 82 0a41 41 0 1 1 -82 0"/></defs>
              <text fill="currentColor"><textPath href="#loop" textLength="256">SCROLL TO EXPLORE • ABOUT ME • </textPath></text>
              <path d="M55 35v40m-16-16 16 16 16-16" stroke="currentColor" strokeWidth="2.4" fill="none"/>
            </svg>
          </a>
        </PortraitPanel>
      </div>
      <div className="core-stack">
        <a href="#stack" className="label">Core stack ↘</a>
        {tools.map(([icon, name]) =>
          <a key={icon} href={`/?skill=${encodeURIComponent(name)}#stack`}>
            <Image src={`/stack/${icon}.svg`} width={26} height={26} alt="" unoptimized />{name}
          </a>
        )}
      </div>
    </section>
  );
}
