import Image from "next/image";
import localFont from "next/font/local";
import { profile } from "@/content/portfolio";
import { PortraitPanel } from "./portrait-panel";
import { PortraitOptics } from "./portrait-optics";
import { MagneticInner } from "./home-pointer-effects";
import { CoreStack } from "./core-stack";
import { HeroMotion } from "./hero-motion";
import { HeroStackRow } from "./hero-stack-row";

const heroMono = localFont({
  src: "../app/fonts/geist-mono-latin.woff2",
  variable: "--hero-mono",
  weight: "100 900",
  display: "swap",
});

export function Availability() {
  return <p className="status mono">Available for freelance</p>;
}

export function Hero() {
  const github = profile.profiles.find(p => p.label === "GitHub")?.href ?? "https://github.com/om-patil-builds";
  const linkedin = profile.profiles.find(p => p.label === "LinkedIn")?.href ?? profile.linkedin;

  return (
    <>
      <section
        className={`hero-stage ${heroMono.variable}`}
        id="home"
        tabIndex={-1}
        aria-labelledby="name"
      >
        <HeroMotion />
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-cursor-glow" aria-hidden="true" />

        <div className="hero-container">
          <div className="hero-grid">
            {/* Child 1: Identity header (Top-left on desktop, 1st on mobile/tablet) */}
            <div className="hero-left-top">
              <div className="hero-badge">
                <span className="hero-badge-dot" aria-hidden="true" />
                <span>Available for Freelance &amp; Contracts</span>
              </div>

              <h1 id="name" className="hero-heading">
                {profile.name}
              </h1>

              <div className="hero-role-row">
                <span className="hero-role-bar" aria-hidden="true" />
                <p className="hero-role-text">Full Stack Developer &amp; Freelancer</p>
              </div>

              <p className="hero-description">
                Building scalable, intelligent and user-focused web applications. Open for freelance contracts &amp; full-stack development.
              </p>
            </div>

            {/* Child 2: Portrait visual (Right span-2 on desktop, 2nd on mobile/tablet) */}
            <div className="hero-right-visual">
              <PortraitPanel>
                <div className="portrait-image">
                  <Image
                    src={profile.portrait}
                    alt={`Portrait of ${profile.name}`}
                    fill
                    unoptimized
                    draggable={false}
                    loading="eager"
                    fetchPriority="high"
                  />
                  <PortraitOptics />
                </div>
              </PortraitPanel>
            </div>

            {/* Child 3: Stack, CTAs & Socials (Bottom-left on desktop, 3rd on mobile/tablet) */}
            <div className="hero-left-bottom">
              <HeroStackRow />

              <div className="hero-cta-group">
                <a className="hero-btn hero-btn-primary" href="#work" data-magnetic data-optics="action">
                  <MagneticInner>
                    <span>View Projects</span>
                    <svg className="hero-btn-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 17 17 7" />
                      <path d="M7 7h10v10" />
                    </svg>
                  </MagneticInner>
                </a>

                <a className="hero-btn hero-btn-outline" href={profile.resume} download data-magnetic data-optics="action">
                  <MagneticInner>
                    <svg className="hero-btn-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    <span>Download CV</span>
                  </MagneticInner>
                </a>

                <a className="hero-btn hero-btn-subtle" href="#freelance" data-magnetic data-optics="action">
                  <MagneticInner>
                    <span>Freelance Services</span>
                    <svg className="hero-btn-icon hero-btn-accent" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                    </svg>
                  </MagneticInner>
                </a>

                <a className="hero-btn hero-btn-connect" href="#contact" data-magnetic data-optics="action">
                  <MagneticInner>
                    <span>Let&apos;s Connect</span>
                  </MagneticInner>
                </a>

                <div className="hero-social-squares" aria-label="Social links">
                  <a
                    href={github}
                    target="_blank"
                    rel="noreferrer"
                    className="hero-social-tile"
                    aria-label={`${profile.name} on GitHub`}
                    title="GitHub"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.08.67-3.73-1.31-3.73-1.31-.51-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.61 1.21 3.25.92.1-.72.39-1.21.7-1.49-2.46-.28-5.05-1.23-5.05-5.48 0-1.22.43-2.22 1.14-3-.11-.29-.49-1.42.11-2.95 0 0 .93-.3 3.05 1.13a10.6 10.6 0 0 1 5.55 0c2.12-1.43 3.05-1.13 3.05-1.13.6 1.53.22 2.66.11 2.95.71.78 1.14 1.78 1.14 3.01 0 4.26-2.6 5.19-5.07 5.47.4.35.75 1.02.75 2.06v3.05c0 .3.2.64.77.53A11.1 11.1 0 0 0 12 .9Z" />
                    </svg>
                  </a>

                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="hero-social-tile"
                    aria-label={`${profile.name} on LinkedIn`}
                    title="LinkedIn"
                  >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        d="M2 1h20q1 0 1 1v20q0 1-1 1H2q-1 0-1-1V2q0-1 1-1ZM4 9h3v11H4zm1.5-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM10 9v11h3v-6c0-3.1 4-3.4 4 0v6h3v-7c0-5-5-5-7-2.6V9Z"
                      />
                    </svg>
                  </a>

                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=ompatil0993@gmail.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-social-tile"
                    aria-label={`Email ${profile.name}`}
                    title={profile.email}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-scroll-bar">
            <a href="#about" className="hero-scroll-cue">
              <span className="hero-scroll-dot" aria-hidden="true" />
              <span>Scroll to explore</span>
              <svg className="hero-scroll-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5v14" />
                <path d="m19 12-7 7-7-7" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      <div className="shell core-stack-shell">
        <CoreStack />
      </div>
    </>
  );
}
