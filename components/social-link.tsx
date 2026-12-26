import { profile } from "@/content/portfolio";

export function SocialIcon({ label, size = 18 }: { label: string; size?: number }) {
  if (label === "GitHub") {
    return (
      <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.08.67-3.73-1.31-3.73-1.31-.51-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.61 1.21 3.25.92.1-.72.39-1.21.7-1.49-2.46-.28-5.05-1.23-5.05-5.48 0-1.22.43-2.22 1.14-3-.11-.29-.49-1.42.11-2.95 0 0 .93-.3 3.05 1.13a10.6 10.6 0 0 1 5.55 0c2.12-1.43 3.05-1.13 3.05-1.13.6 1.53.22 2.66.11 2.95.71.78 1.14 1.78 1.14 3.01 0 4.26-2.6 5.19-5.07 5.47.4.35.75 1.02.75 2.06v3.05c0 .3.2.64.77.53A11.1 11.1 0 0 0 12 .9Z" />
      </svg>
    );
  }
  if (label === "LinkedIn") {
    return (
      <svg aria-hidden="true" width={size - 1} height={size - 1} viewBox="0 0 24 24" fill="currentColor">
        <path
          fillRule="evenodd"
          d="M2 1h20q1 0 1 1v20q0 1-1 1H2q-1 0-1-1V2q0-1 1-1ZM4 9h3v11H4zm1.5-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM10 9v11h3v-6c0-3.1 4-3.4 4 0v6h3v-7c0-5-5-5-7-2.6V9Z"
        />
      </svg>
    );
  }
  return null;
}

export function SocialLinks() {
  return (
    <div className="socials">
      {profile.profiles.map(({ label, href }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${profile.name} on ${label}`}
        >
          <SocialIcon label={label} size={18} />
          <span>{label}</span>
        </a>
      ))}
    </div>
  );
}
