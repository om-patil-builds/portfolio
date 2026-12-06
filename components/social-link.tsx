import { profile } from "@/content/portfolio";

export function SocialLinks() {
  return (
    <div className="social-links">
      {profile.profiles.map(({ label, href }) => (
        <a key={href} href={href} aria-label={`${profile.name} on ${label}`}>
          {label === "GitHub" && (
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.08.67-3.73-1.31-3.73-1.31-.51-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.61 1.21 3.25.92.1-.72.39-1.21.7-1.49-2.46-.28-5.05-1.23-5.05-5.48 0-1.22.43-2.22 1.14-3-.11-.29-.49-1.42.11-2.95 0 0 .93-.3 3.05 1.13a10.6 10.6 0 0 1 5.55 0c2.12-1.43 3.05-1.13 3.05-1.13.6 1.53.22 2.66.11 2.95.71.78 1.14 1.78 1.14 3.01 0 4.26-2.6 5.19-5.07 5.47.4.35.75 1.02.75 2.06v3.05c0 .3.2.64.77.53A11.1 11.1 0 0 0 12 .9Z"/>
            </svg>
          )}
          {label}<span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}
