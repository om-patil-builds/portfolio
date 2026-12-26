import Image from "next/image";
import { Manrope } from "next/font/google";
import localFont from "next/font/local";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { MagneticInner } from "@/components/home-pointer-effects";
import { Arrow } from "@/components/mark";
import { ProjectFigure } from "@/components/project";
import { TechnologyIcon } from "@/components/technology-icon";
import { profile, projects, skillGroups } from "@/content/portfolio";
import { matchProjectEvidence, resolveCanonicalSkill } from "@/lib/skills-ecosystem";
import { pageMetadata } from "@/lib/site";

import "./case-study.css";

const heading = Manrope({ subsets: ["latin"], display: "swap", variable: "--case-heading" });
const body = localFont({
  src: "../../fonts/geist-latin.woff2",
  weight: "100 900",
  variable: "--case-body",
  display: "swap",
});

type Showcase = {
  shortTitle?: string;
  overview: string;
  contribution: string;
  features: string[];
};

const showcases: Record<string, Showcase> = {
  "geointelligent-platform": {
    overview: "GeoIntel helps sales teams find local businesses and prioritise prospects for outreach.",
    contribution:
      "I built the backend, including the Google Places and Gemini integrations. I also designed and built the initial interface, which my teammate refined and animated.",
    features: [
      "Search by business type and location",
      "AI-generated business summaries",
      "Lead ranking for sales follow-up",
    ],
  },
  "ai-voice-assistant": {
    overview: "A browser-based voice assistant that lets you interrupt a spoken reply and resume it on command.",
    contribution:
      "I built the audio controls and the server that transcribes speech, generates responses and streams audio back to the browser.",
    features: [
      "Conversations in English, Hindi and Marathi",
      "Sentence-by-sentence audio streaming",
      "Real-time speech detection",
      "Session recovery after connection loss",
    ],
  },
  "empirical-india": {
    overview: "An online catalogue for manufacturers comparing roll-forming machinery.",
    contribution:
      "I helped build the responsive catalogue, linking each machine’s specifications to its enquiry form.",
    features: [
      "Production line specifications",
      "Interactive machinery previews",
      "Enquiry forms for individual models",
    ],
  },
  "ovee-paithani": {
    shortTitle: "Ovee Paithani",
    overview: "An online storefront for a Paithani saree business in Yeola serving retail and wholesale buyers.",
    contribution:
      "I led frontend development and built the responsive storefront. I integrated the cart, checkout and enquiry forms with APIs developed by my teammates.",
    features: [
      "Wishlists and carts saved between visits",
      "Razorpay checkout",
      "Live order tracking",
      "Wholesale registration and enquiries",
    ],
  },
};

// Full-colour marks from SVG Logos, SVGL (Groq) and Simple Icons (Razorpay).
const brandIcons: Record<string, string> = {
  "Google Places API": "google-maps",
  "Google Gemini": "gemini",
  "Groq Whisper": "groq",
  "Edge Neural TTS": "edge",
  Razorpay: "razorpay",
  Cloudinary: "cloudinary",
  "Gmail SMTP": "gmail",
  "JWT Authentication": "jwt",
};

type Props = { params: Promise<{ slug: string }> };

function findProject(slug: string) {
  return projects.find(project => project.slug === slug) ?? notFound();
}

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const project = findProject((await params).slug);
  return pageMetadata(
    `${project.title} — ${profile.name}`,
    showcases[project.slug].overview,
    `/work/${project.slug}`,
    project.shareImage,
  );
}

export default async function CaseStudy({ params }: Props) {
  const project = findProject((await params).slug);
  const showcase = showcases[project.slug];
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const allSkills = skillGroups.flatMap(group => group.skills);
  const technologies = project.technologies.map(tool => ({
    tool,
    canonical: resolveCanonicalSkill(tool, allSkills),
  }));
  for (const skill of allSkills) {
    if (technologies.some(item => item.canonical === skill)) continue;
    if (matchProjectEvidence(skill, [project]).length) {
      technologies.push({ tool: skill, canonical: skill });
    }
  }

  return (
    <main id="main" tabIndex={-1} className={`shell case case-study ${heading.variable} ${body.variable}`}>
      <header className="case-hero">
        <div className="case-intro">
          <Link className="case-back" href="/#work">
            <span aria-hidden="true">←</span> Selected work
          </Link>
          <ViewTransition name={`project-title-${project.slug}`} share="morph" default="none">
            <h1>{showcase.shortTitle ?? project.title}</h1>
          </ViewTransition>
          <p>{showcase.overview}</p>
          <div className="case-actions">
            {project.links.map(link => (
              <a
                key={link.href}
                className={link.primary ? "button primary" : "case-action"}
                href={link.href}
              >
                {link.label} <Arrow />
              </a>
            ))}
            <Link href="/#contact" className="case-action" data-magnetic>
              <MagneticInner>Contact Om <Arrow /></MagneticInner>
            </Link>
          </div>
        </div>
        <ProjectFigure project={project} detailed />
      </header>

      {/* Keep the homepage’s backend example link anchored to the relevant work. */}
      <div className="case-details" id="case-arch-heading">
        <section id="section-my-contribution">
          <h2>My contribution</h2>
          <p>{showcase.contribution}</p>
        </section>
        <section>
          <h2>Key features</h2>
          <ul>
            {showcase.features.map(feature => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="case-stack">
        <h2 id="case-stack-label">Technology stack</h2>
        <ul aria-labelledby="case-stack-label">
          {technologies.map(({ tool, canonical }) => {
            const brand = brandIcons[tool];
            const mark = (
              <>
                {brand ? (
                  <Image src={`/stack/brands/${brand}.svg`} alt="" width={17} height={17} />
                ) : (
                  <TechnologyIcon name={canonical ?? tool} />
                )}
                {tool}
              </>
            );
            return (
              <li key={tool}>
                {canonical ? (
                  <Link
                    href={`/?skill=${encodeURIComponent(canonical)}#stack`}
                    title={`Inspect ${canonical} in technical ecosystem`}
                  >
                    {mark}
                  </Link>
                ) : (
                  <span>{mark}</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <Link href={`/work/${next.slug}`} className="case-next">
        <Image src={next.image} alt="" sizes="clamp(112px, 14vw, 160px)" />
        <span>
          <span className="mono">Next project</span>
          <strong>{showcases[next.slug].shortTitle ?? next.title}</strong>
        </span>
        <Arrow />
      </Link>
    </main>
  );
}
