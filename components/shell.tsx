import Link from "next/link";
import { navigation, profile } from "@/content/portfolio";
import { ThemeSwitch } from "./theme-switch";
import { Mark } from "./mark";

import { SectionNavigation } from "./section-navigation";
import { NavigationMenu } from "./navigation-menu";
import { ScrollProgress } from "./scroll-progress";

export function Header() {
  return (
    <header className="header" style={{ viewTransitionName: "site-header" }}>
      <ScrollProgress />
      <div className="header-inner">
        <Link href="/#home" className="brand">
          <Mark />{profile.name}
        </Link>
        <SectionNavigation />
        <div className="nav-tools">
          <NavigationMenu />
          <ThemeSwitch />
        </div>
      </div>
      <noscript><nav className="fallback-nav" aria-label="Section links">{navigation.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></noscript>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="shell footer">
      <a href="#top" className="brand"><Mark />{profile.name}</a>
      <small>{profile.role} · {profile.location}</small>
      <div className="footer-links">
        <a href={profile.resume} download>Download résumé ↓</a>
        <a href={profile.resume} target="_blank" rel="noreferrer">View PDF ↗</a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
