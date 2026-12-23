import Link from "next/link";
import { navigation, profile } from "@/content/portfolio";
import { ThemeSwitch } from "./theme-switch";
import { SocialLinks } from "./social-link";

import { SectionNavigation } from "./section-navigation";
import { NavigationMenu } from "./navigation-menu";
import { ScrollProgress } from "./scroll-progress";

export function Header() {
  return (
    <header className="header" style={{ viewTransitionName: "site-header" }}>
      <ScrollProgress />
      <div className="header-inner">
        <Link href="/" className="brand">
          <i aria-hidden="true" />
          <span>{profile.name}</span>
          <span className="brand-tag">MERN · ’27</span>
        </Link>
        <SectionNavigation />
        <div className="nav-tools">
          <NavigationMenu />
          <ThemeSwitch />
          <Link className="button primary nav-cta" href="/#contact" data-magnetic>
            <span className="magnetic-inner">Start a Project</span>
          </Link>
        </div>
      </div>
      <noscript><nav className="fallback-nav" aria-label="Section links">{navigation.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></noscript>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="shell footer">
      <div className="footer-identity">
        <span className="monogram" aria-hidden="true">{profile.initials}</span>
        <span>
          <strong>{profile.name}</strong>
          <small>{profile.role} · {profile.location}</small>
        </span>
      </div>
      <div className="footer-links">
        <SocialLinks />
        <a href={profile.emailHref}>Email</a>
        <a href={`tel:+91${profile.phone}`}>Call</a>
        <a href={profile.resume} download>Résumé ↓</a>
        <a href={profile.resume} target="_blank" rel="noreferrer">View résumé<span className="sr-only"> (opens in a new tab)</span></a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
