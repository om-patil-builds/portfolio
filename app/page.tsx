import Image from "next/image";
import { SectionEntrances } from "@/components/section-entrances";
import { SocialLinks } from "@/components/social-link";
import { Availability, Hero } from "@/components/hero";
import { ProjectPreview } from "@/components/project";
import { Expertise } from "@/components/expertise";
import { CareerTimeline, type MilestoneItem } from "@/components/career-timeline";
import { CopyEmail, Inquiry } from "@/components/contact-tools";
import { ServiceShowcase } from "@/components/service-showcase";
import { Arrow } from "@/components/mark";
import { award, education, experience, profile, projects } from "@/content/portfolio";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  `${profile.name} — ${profile.role}`,
  `Explore ${profile.name}’s developer portfolio, MERN stack and project case studies.`,
  "/",
  "/art/social.png",
);

function About() {
  const milestones: MilestoneItem[] = [
    ...experience.map(job => ({
      id: `exp-${job.organization}`,
      dates: job.dates,
      title: job.organization.replace(", Nashik", ""),
      logo: job.logo,
      subtitle: `${job.role} · Nashik`,
      body: job.contribution,
      kind: "experience" as const,
    })),
    ...education.map(entry => ({
      id: `edu-${entry.institution}`,
      dates: entry.dates,
      title: entry.qualification,
      logo: "/career/svit-header.png",
      subtitle: "",
      body: entry.institution,
      kind: "education" as const,
    })),
  ];

  return (
    <section id="about" className="section split" tabIndex={-1} aria-labelledby="about-heading">
      <div className="story">
        <h2 id="about-heading" className="label mono" data-reveal>
          About me
        </h2>
        <p className="quote" data-reveal>
          {profile.bio[0]}
        </p>
        {profile.bio.slice(1).map(text => (
          <p key={text} data-reveal>
            {text}
          </p>
        ))}
        <a className="line" href={profile.resume} target="_blank" rel="noreferrer">
          View résumé <Arrow />
        </a>
      </div>
      <div className="career">
        <h3 className="mono">Experience &amp; education</h3>
        <CareerTimeline items={milestones} />
      </div>
    </section>
  );
}

function Freelance() {
  return (
    <section id="freelance" className="section" tabIndex={-1} aria-labelledby="services-heading">
      <div className="head" data-reveal>
        <h2 id="services-heading">
          Freelance <span>development</span>
        </h2>
        <a className="line" href="#contact">
          Discuss a project <Arrow />
        </a>
      </div>
      <ServiceShowcase />
    </section>
  );
}

// Include the bends in the distance calculation so each stop lights up on arrival.
function TransitRoute({ compact = false }: { compact?: boolean }) {
  const points = compact
    ? [
        [6, 28],
        [62, 28],
        [80, 10],
        [120, 10],
        [180, 10],
        [203, 33],
        [244, 33],
        [288, 33],
        [310, 11],
        [354, 11],
      ]
    : [
        [9, 49],
        [212, 49],
        [247, 14],
        [367, 14],
        [502, 14],
        [546, 58],
        [665, 58],
        [854, 58],
        [897, 15],
        [1191, 15],
      ];
  const distances = [0];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const [lastX, lastY] = points[i - 1];
    distances.push(distances[i - 1] + Math.hypot(x - lastX, y - lastY));
  }
  const length = distances[distances.length - 1];
  const terminal = points[points.length - 1];
  const r = compact ? 4 : 6;

  return (
    <svg
      className={compact ? "transit compact" : "transit wide"}
      viewBox={compact ? "0 0 360 44" : "0 0 1200 76"}
      aria-hidden="true"
      fill="none"
    >
      <g stroke="currentColor" strokeWidth={compact ? 1.25 : 2}>
        {compact ? (
          <path d="M0 18H42L62 38H113L141 10H217L240 33H360" />
        ) : (
          <>
            <path d="M0 16H75L108 49H173L196 72H309L367 14H428L473 59H694L735 18H814L854 58H1200" />
            <path d="M245 76L296 25H498L540 67H656L708 15H801L831 45H955L1000 0" />
          </>
        )}
      </g>
      <path
        className="route"
        pathLength="1"
        d={`M${points.map(point => point.join(" ")).join("L")}`}
        stroke="var(--accent)"
        strokeWidth={compact ? 2.5 : 4}
        strokeLinejoin="round"
      />
      {[0, 3, 6, 7, 8].map(index => (
        <circle
          className="station"
          key={index}
          cx={points[index][0]}
          cy={points[index][1]}
          r={r}
          style={{ animationDelay: `${Math.round((900 * distances[index]) / length)}ms` }}
        />
      ))}
      <rect
        className="terminus"
        x={terminal[0] - r}
        y={terminal[1] - r}
        width={2 * r}
        height={2 * r}
      />
    </svg>
  );
}

function Awards() {
  return (
    <section id="achievements" className="section" tabIndex={-1} aria-labelledby="award-heading">
      <div className="award-heading" data-reveal>
        <h2 className="label mono" id="award-heading">
          Awards &amp; achievements
        </h2>
        <span className="mono">{award.dates}</span>
      </div>
      <TransitRoute />
      <TransitRoute compact />
      <div className="split award">
        <div className="award-copy" data-reveal>
          <div className="place">
            <span className="sr-only">{award.result}</span>
            <span aria-hidden="true">
              1<sup>st</sup> place
            </span>
          </div>
          <h3>{award.event}</h3>
          <p>Organized by {award.organizer}</p>
          <h3 className="transit-title">{award.title}</h3>
          <p>{award.contribution}</p>
          <p>{award.outcome}</p>
          <div className="socials">
            {award.sources.map(source => (
              <a key={source.href} className="line" href={source.href}>
                {source.label} <Arrow />
              </a>
            ))}
          </div>
        </div>
        <figure className="certificate" data-reveal>
          <a
            className="certificate-preview"
            href={award.certificate.pdf}
            target="_blank"
            rel="noreferrer"
            data-optics="surface"
          >
            <Image
              src={award.certificate.thumbnail}
              width={1500}
              height={1060}
              alt={`Om Patil’s first-place certificate for ${award.event} — open PDF in a new tab`}
              unoptimized
            />
          </a>
          <figcaption>
            <span className="mono">Certificate of excellence</span>
            <span className="mono">PDF · 1 page</span>
          </figcaption>
          <div className="certificate-actions">
            <a href={award.certificate.pdf} className="button ink" target="_blank" rel="noreferrer">
              View Certificate <Arrow />
            </a>
            <a href={award.certificate.pdf} className="line" download>
              Download Certificate <Arrow direction="download" />
            </a>
          </div>
        </figure>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="section split" tabIndex={-1} aria-labelledby="contact-heading">
      <div className="contact-details">
        <Availability />
        <h2 id="contact-heading" data-reveal>
          <a href="#inquiry-name">
            Let’s talk <Arrow />
          </a>
        </h2>
        <div className="contact-channels">
          <div className="email" data-reveal>
            <a href={profile.emailHref}>{profile.email}</a>
            <CopyEmail email={profile.email} />
          </div>
          <div className="contact-links-row" data-reveal>
            <a className="contact-phone" href={`tel:+91${profile.phone}`}>
              <svg
                className="contact-phone-icon"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
              </svg>
              <span>+91 {profile.phone}</span>
            </a>
            <SocialLinks />
          </div>
        </div>
      </div>
      <Inquiry />
    </section>
  );
}

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <SectionEntrances>
        <About />
        <Freelance />
        <Expertise
          projects={projects.map(({ title, slug, technologies, sections }) => ({
            title,
            slug,
            technologies,
            sections,
          }))}
        />
        <section id="work" className="section" tabIndex={-1} aria-labelledby="projects-heading">
          <div className="head" data-reveal>
            <h2 id="projects-heading">Featured projects</h2>
            <nav className="index" aria-label="Selected projects">
              {projects.map((project, i) => (
                <a href={`#preview-${project.slug}`} key={project.slug}>
                  <span className="mono">0{i + 1}</span>
                  {project.title
                    .replace("Real-Time ", "")
                    .replace(" Platform", "")
                    .replace("Developer portfolio", "Portfolio")}
                </a>
              ))}
            </nav>
          </div>
          <div className="project-gallery">
            {projects.map((project, index) => (
              <ProjectPreview key={project.slug} project={project} index={index} />
            ))}
          </div>
        </section>
        <Awards />
        <Contact />
      </SectionEntrances>
    </main>
  );
}
