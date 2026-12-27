import { Manrope } from "next/font/google";
import localFont from "next/font/local";
import { SectionEntrances } from "@/components/section-entrances";
import { SocialLinks } from "@/components/social-link";
import { Availability, Hero } from "@/components/hero";
import { FeaturedProjectsGallery } from "@/components/featured-projects-gallery";
import { Expertise } from "@/components/expertise";
import { CareerTimeline, type MilestoneItem } from "@/components/career-timeline";
import { CertificateShowcase } from "@/components/certificate-showcase";
import { CopyEmail, Inquiry } from "@/components/contact-tools";
import { ServiceShowcase } from "@/components/service-showcase";
import { Arrow } from "@/components/mark";
import { award, education, experience, profile, projects } from "@/content/portfolio";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  `${profile.name} — ${profile.role}`,
  `Explore ${profile.name}’s MERN stack projects and case studies. He completed a three-month internship at ARobiX AI, building REST APIs and integrating AI features.`,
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
          View Resume <Arrow />
        </a>
      </div>
      <div className="career">
        <h3 className="mono">Experience &amp; education</h3>
        <CareerTimeline items={milestones} />
      </div>
    </section>
  );
}

const freelanceHeading = Manrope({
  subsets: ["latin"],
  variable: "--freelance-heading",
  display: "swap",
  preload: false,
});

const freelanceBody = localFont({
  src: "./fonts/geist-latin.woff2",
  variable: "--freelance-body",
  weight: "100 900",
  display: "swap",
  preload: false,
});

function Freelance() {
  return (
    <section
      id="freelance"
      className={`section ${freelanceHeading.variable} ${freelanceBody.variable}`}
      tabIndex={-1}
      aria-labelledby="services-heading"
    >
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

function Awards() {
  return (
    <section
      id="achievements"
      className={`section ${freelanceHeading.variable} ${freelanceBody.variable}`}
      tabIndex={-1}
      aria-labelledby="award-heading"
    >
      <div className="award-heading" data-reveal>
        <h2 className="label mono" id="award-heading">
          Awards &amp; achievements
        </h2>
        <span className="mono">{award.dates}</span>
      </div>
      <div className="award-hairline" aria-hidden="true">
        <span className="award-hairline-trace" />
      </div>
      <div className="split award">
        <div className="award-copy" data-reveal>
          <div className="place">
            <span className="sr-only">{award.result}</span>
            <span aria-hidden="true">
              1<sup>st</sup> place
            </span>
          </div>
          <div className="award-event-block">
            <h3>{award.event}</h3>
            <p className="award-organizer">Organized by {award.organizer}</p>
          </div>
          <div className="award-project-block">
            <h3 className="transit-title">{award.title}</h3>
            <p>{award.contribution}</p>
            <p className="award-outcome">{award.outcome}</p>
          </div>
          <div className="socials">
            {award.sources.map(source => (
              <a
                key={source.href}
                className="line"
                href={source.href}
                target="_blank"
                rel="noreferrer"
              >
                {source.label} <Arrow />
              </a>
            ))}
          </div>
        </div>
        <CertificateShowcase
          title={award.title}
          event={award.event}
          organizer={award.organizer}
          dates={award.dates}
          result={award.result}
          pdfHref={award.certificate.pdf}
          thumbnailSrc={award.certificate.thumbnail}
        />
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section
      id="contact"
      className={`section split ${freelanceHeading.variable} ${freelanceBody.variable}`}
      data-optics="surface"
      tabIndex={-1}
      aria-labelledby="contact-heading"
    >
      <div className="contact-ambient" aria-hidden="true" />
      <div className="contact-details">
        <Availability />
        <h2 id="contact-heading">
          <a href="#inquiry-name">
            <span data-reveal>Let’s talk</span> <Arrow />
          </a>
        </h2>
        <div className="contact-channels">
          <div className="email" data-reveal>
            <span className="contact-channel-label mono">Direct email</span>
            <div className="email-row">
              <a href={profile.emailHref}>{profile.email}</a>
              <CopyEmail email={profile.email} />
            </div>
          </div>
          <div className="contact-links-row" data-reveal>
            <a className="contact-phone" href={`tel:+91${profile.phone}`}>
              <svg
                className="contact-phone-icon"
                width="16"
                height="16"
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
          headingClassName={freelanceHeading.variable}
          projects={projects.map(({ title, slug, technologies, sections, architecture }) => ({
            title,
            slug,
            technologies,
            sections,
            architecture,
          }))}
        />
        <section
          id="work"
          className={`section ${freelanceHeading.variable} ${freelanceBody.variable}`}
          tabIndex={-1}
          aria-labelledby="projects-heading"
        >
          <FeaturedProjectsGallery projects={projects} />
        </section>
        <Awards />
        <Contact />
      </SectionEntrances>
    </main>
  );
}
