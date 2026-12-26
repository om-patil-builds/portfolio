import Link from "next/link";
import localFont from "next/font/local";
import { navigation, profile } from "@/content/portfolio";
import { FooterLinks } from "./footer-links";
import { SectionNavigation } from "./section-navigation";
import { NavigationMenu } from "./navigation-menu";
import { ScrollProgress } from "./scroll-progress";

const footerBody = localFont({
  src: "../app/fonts/geist-latin.woff2",
  variable: "--footer-body",
  weight: "100 900",
  display: "swap",
  preload: false,
});

const footerMono = localFont({
  src: "../app/fonts/geist-mono-latin.woff2",
  variable: "--footer-mono",
  weight: "100 900",
  display: "swap",
  preload: false,
});

function HeaderBrand() {
  return (
    <Link href="/#home" className="logo header-wordmark" aria-label={`${profile.name} home`}>
      <span className="header-wordmark-text">Om Patil</span>
    </Link>
  );
}

function FooterBrand() {
  return (
    <Link
      href="/#home"
      className="logo header-wordmark footer-wordmark"
      aria-label={`${profile.name} home`}
    >
      <span className="header-wordmark-text">Om Patil</span>
    </Link>
  );
}

export function Header() {
  return (
    <header className="header" style={{ viewTransitionName: "site-header" }}>
      <ScrollProgress />
      <div className="shell bar">
        <HeaderBrand />
        <SectionNavigation>
          <NavigationMenu />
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
    <footer className={`shell footer ${footerBody.variable} ${footerMono.variable}`}>
      <div className="footer-identity">
        <FooterBrand />
        <span className="footer-sep" aria-hidden="true" />
        <span className="mono footer-location">Nashik, India</span>
      </div>
      <FooterLinks />
    </footer>
  );
}
