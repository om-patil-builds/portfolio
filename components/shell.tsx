import Link from "next/link";
import { navigation, profile } from "@/content/portfolio";
import { ThemeSwitch } from "./theme-switch";

export function Header() {
  return <header className="shell header">
    <Link href="/" className="brand"><span className="monogram" aria-hidden="true">{profile.initials}</span><span className="brand-name">{profile.name}<b aria-hidden="true">.</b></span></Link>
    <div className="flex items-center nav-area">
      <nav aria-label="Main navigation" className="flex items-center">{navigation.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
      <ThemeSwitch />
    </div>
  </header>;
}

export function Footer() {
  return (
    <footer className="shell footer">
      <div className="footer-identity">
        <span className="monogram" aria-hidden="true">{profile.initials}</span>
        <span><strong>© {profile.name}</strong><small>{profile.role}</small></span>
      </div>
      <div className="footer-links">
        <a href={profile.resume} download>Résumé ↓</a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
