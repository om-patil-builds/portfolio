import Link from "next/link";
import { navigation, profile } from "@/content/portfolio";
import { ThemeSwitch } from "./theme-switch";
import { Arrow, Mark } from "./mark";
import { SectionNavigation } from "./section-navigation";
import { NavigationMenu } from "./navigation-menu";
import { ScrollProgress } from "./scroll-progress";

function Brand() {
  return (
    <Link href="/#home" className="logo" aria-label={`${profile.name} home`}>
      <Mark />
    </Link>
  );
}

export function Header() {
  return (
    <header className="header" style={{ viewTransitionName: "site-header" }}>
      <ScrollProgress />
      <div className="shell bar">
        <Brand />
        <SectionNavigation>
          <NavigationMenu />
          <ThemeSwitch />
        </SectionNavigation>
      </div>
      <noscript>
        <nav className="fallback-nav" aria-label="Section links">
          {navigation.map(item => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
      </noscript>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="shell footer">
      <div className="footer-identity">
        <Brand />
        <span>
          {profile.name}
          <span className="mono">{profile.location}</span>
        </span>
      </div>
      <nav className="footer-links" aria-label="Footer">
        <a href={profile.resume} download>
          Download résumé <Arrow direction="download" />
        </a>
        <a href={profile.resume} target="_blank" rel="noreferrer">
          View PDF <Arrow />
        </a>
        <a href="#top">
          Back to top <Arrow direction="up" />
        </a>
      </nav>
    </footer>
  );
}
