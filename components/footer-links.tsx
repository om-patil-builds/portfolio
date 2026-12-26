import type { ReactNode } from "react";
import { profile } from "@/content/portfolio";
import { Arrow } from "./mark";
import { SocialIcon } from "./social-link";

function FooterLink({
  label,
  className,
  href,
  target,
  rel,
  download,
  ariaLabel,
  leading,
  trailing,
}: {
  label: string;
  className?: string;
  href: string;
  target?: string;
  rel?: string;
  download?: boolean;
  ariaLabel?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <a
      className={className}
      href={href}
      target={target}
      rel={rel}
      download={download}
      aria-label={ariaLabel}
    >
      {leading}
      <span>{label}</span>
      {trailing}
    </a>
  );
}

export function FooterLinks() {
  return (
    <nav className="footer-links" aria-label="Footer">
      <div className="footer-group footer-socials" aria-label="Social profiles">
        {profile.profiles.map(({ label, href }) => (
          <FooterLink
            key={href}
            label={label}
            className="footer-social"
            href={href}
            target="_blank"
            rel="noreferrer"
            ariaLabel={`${profile.name} on ${label}`}
            leading={<SocialIcon label={label} size={15} />}
          />
        ))}
      </div>
      <span className="footer-divider" aria-hidden="true" />
      <div className="footer-group footer-resume" aria-label="Resume">
        <FooterLink
          label="Download Resume"
          className="footer-action"
          href={profile.resume}
          download
          trailing={<Arrow direction="download" />}
        />
        <FooterLink
          label="View PDF"
          className="footer-action"
          href={profile.resume}
          target="_blank"
          rel="noreferrer"
          trailing={<Arrow />}
        />
      </div>
      <span className="footer-divider footer-divider-end" aria-hidden="true" />
      <FooterLink
        label="Back to top"
        className="footer-top"
        href="#top"
        ariaLabel="Back to top"
        trailing={
          <span className="footer-top-badge" aria-hidden="true">
            <Arrow direction="up" />
          </span>
        }
      />
    </nav>
  );
}
