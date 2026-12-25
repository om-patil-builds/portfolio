import Image from "next/image";
import { profile } from "@/content/portfolio";
import { PortraitPanel } from "./portrait-panel";
import { SocialLinks } from "./social-link";
import { PortraitDissolve } from "./portrait-dissolve";
import { MagneticInner } from "./home-pointer-effects";
import { Arrow } from "./mark";
import { CoreStack } from "./core-stack";

// The pixels follow the left shoulder on the same square as the cutout.
function PixelEdge() {
  return (
    <svg className="edge" viewBox="0 0 48 48" aria-hidden="true">
      <g fill="currentColor">
        <path opacity=".18" d="M7 27h.7v.7H7z M4 31h1v1H4z M6 32h1v1H6z M1 34h.6v.6H1z M4 37h1v1H4z" />
        <path opacity=".42" d="M9 29h1v1H9z M5 30h.7v.7H5z M3 33h1v1H3z M6 34h1v1H6z M5 39h.7v.7H5z" />
        <path opacity=".8" d="M7 32h1v1H7z M5 35h1v1H5z M6 37h1v1H6z" />
      </g>
      <path fill="var(--accent)" d="M3 29h.65v.65H3z M7 31h.8v.8H7z M2 38h.5v.5H2z M5 36h1v1H5z" />
    </svg>
  );
}

export function Availability() {
  return <p className="status mono">Available for freelance</p>;
}

export function Hero() {
  return (
    <section className="hero shell" id="home" tabIndex={-1} aria-labelledby="name">
      <div className="cover" data-optics="hero">
        <div className="hero-light" aria-hidden="true" />
        <div className="identity">
          <Availability />
          <h1 id="name">
            {profile.name}
            <span aria-hidden="true">.</span>
          </h1>
          <p className="role">{profile.role}</p>
          <p className="intro">{profile.introduction}</p>
          <div className="actions hero-ctas">
            <a className="button primary" href="#work" data-magnetic data-optics="action">
              <MagneticInner>
                View projects <Arrow direction="down" />
              </MagneticInner>
            </a>
            <a className="download" href={profile.resume} download data-magnetic data-optics="action">
              <MagneticInner>
                Résumé <Arrow direction="download" />
              </MagneticInner>
            </a>
          </div>
          <div className="meta">
            <SocialLinks />
            <span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.6" />
              </svg>
              {profile.location}
            </span>
          </div>
        </div>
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
            <PortraitDissolve />
            <PixelEdge />
          </div>
        </PortraitPanel>
      </div>
      <CoreStack />
    </section>
  );
}
