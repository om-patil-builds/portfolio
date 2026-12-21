import Link from "next/link";
import { navigation, profile } from "@/content/portfolio";
import { ThemeSwitch } from "./theme-switch";
import { SocialLinks } from "./social-link";

export function Header() {
  return (
    <header className="header">
      <div className="shell header-inner">
        <Link href="/" className="brand">
          <span className="monogram" aria-hidden="true">{profile.initials}</span>
          <span className="brand-name">{profile.name}</span>
        </Link>
        <nav className="nav-area" aria-label="Main navigation">
          {navigation.map(item => (
            <a key={item.href} href={item.href}>
              {item.label}{item.href === "/#contact" && <span aria-hidden="true">↗</span>}
            </a>
          ))}
        </nav>
        <ThemeSwitch />
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="shell footer">
      <div className="footer-identity">
        <span className="monogram" aria-hidden="true">{profile.initials}</span>
        <span><strong>© {profile.name}</strong><small>{profile.role}</small></span>
      </div>
      <div className="footer-links">
        <SocialLinks />
        <a href={profile.emailHref}>Email</a>
        <a href={`tel:${profile.phone}`}>Call</a>
        <a href={profile.resume} download>Résumé ↓</a>
        <a href={profile.resume} target="_blank" rel="noreferrer">View résumé<span className="sr-only"> (opens in a new tab)</span></a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
