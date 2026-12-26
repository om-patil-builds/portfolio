import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type KeyboardEvent, type PointerEvent } from "react";
import type { Project } from "@/content/portfolio";
import { Arrow } from "./mark";
import { ProjectNotes } from "./project-notes";
import { ProjectStage } from "./project-stage";
import { TechnologyIcon } from "./technology-icon";

export type GalleryLayoutMode = "desktop" | "tablet" | "mobile";

export function StackMark({ tool }: { tool: string }) {
  if (tool === "Google Places API") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    );
  }
  if (tool === "WebSockets") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M7 17 17 7M7 7h10v10" />
        <path d="M4 12a8 8 0 0 1 8-8m0 16a8 8 0 0 0 8-8" strokeOpacity="0.45" />
      </svg>
    );
  }
  if (tool === "Web Audio API") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 12h2l2-5 3 10 3-13 3 11 2-3h1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (tool === "Groq Whisper") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="9" y="3" width="6" height="10" rx="3" />
        <path d="M6 10a6 6 0 0 0 12 0M12 16v5m-4 0h8" strokeLinecap="round" />
      </svg>
    );
  }
  if (tool === "Edge Neural TTS") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5Z" strokeLinejoin="round" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
      </svg>
    );
  }
  if (tool === "Razorpay") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="M3 10h18M7 15h4" strokeLinecap="round" />
      </svg>
    );
  }
  if (tool === "Cloudinary") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path
          d="M7 18h9.5a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 6.2 8.7 4.2 4.2 0 0 0 7 18Z"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (tool === "Gmail SMTP") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return <TechnologyIcon name={tool === "React" || tool === "Express" ? `${tool}.js` : tool} />;
}

export function ProjectFigure({
  project,
  detailed = false,
  lead = false,
}: {
  project: Project;
  detailed?: boolean;
  lead?: boolean;
}) {
  return (
    <figure>
      <ViewTransition name={`project-figure-${project.slug}`} share="morph" default="none">
        <ProjectStage project={project} detailed={detailed} lead={lead} />
      </ViewTransition>
      <figcaption>{project.caption}</figcaption>
    </figure>
  );
}

export function ProjectPreview({
  project,
  index,
  isActive,
  layoutMode,
  isMounted,
  onActivate,
  onHoverEnter,
  onHoverMove,
  onHoverLeave,
  onRailKeyDown,
}: {
  project: Project;
  index: number;
  isActive: boolean;
  layoutMode: GalleryLayoutMode;
  isMounted: boolean;
  onActivate: (index: number) => void;
  onHoverEnter?: (index: number, event: PointerEvent<HTMLElement>) => void;
  onHoverMove?: (index: number, event: PointerEvent<HTMLElement>) => void;
  onHoverLeave?: (index: number) => void;
  onRailKeyDown?: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
}) {
  const href = `/work/${project.slug}`;
  const panelBodyId = `panel-body-${project.slug}`;
  const bodyInert = isMounted && layoutMode !== "tablet" && !isActive;

  return (
    <article
      id={`preview-${project.slug}`}
      className="gallery-panel"
      data-active={isActive}
      data-optics="project"
      onPointerEnter={event => onHoverEnter?.(index, event)}
      onPointerMove={event => onHoverMove?.(index, event)}
      onPointerLeave={() => onHoverLeave?.(index)}
      onPointerCancel={() => onHoverLeave?.(index)}
    >
      {/* Compact vertical spine rail for collapsed desktop panels */}
      <button
        type="button"
        className="rail-trigger"
        aria-expanded={isActive}
        aria-controls={panelBodyId}
        aria-label={`Expand ${project.title}`}
        tabIndex={isMounted && layoutMode === "desktop" && !isActive ? 0 : -1}
        onClick={() => onActivate(index)}
        onKeyDown={event => onRailKeyDown?.(event, index)}
      >
        <span className="rail-backdrop" aria-hidden="true">
          <Image
            src={project.image}
            alt=""
            loading="eager"
            sizes="260px"
          />
        </span>
        <span className="rail-top">
          <span className="mono rail-index">0{index + 1}</span>
          <span className="rail-dot" aria-hidden="true" />
        </span>
        <span className="rail-title">
          {project.title.replace(" — Retail & Wholesale E-Commerce", "")}
        </span>
        <span className="rail-bottom mono">
          <span>View</span>
          <Arrow />
        </span>
      </button>

      {/* Compact vertical tap-to-expand header for mobile */}
      <button
        type="button"
        className="mobile-panel-trigger"
        aria-expanded={isActive}
        aria-controls={panelBodyId}
        onClick={() => onActivate(index)}
      >
        <span className="mobile-thumb" aria-hidden="true">
          <Image src={project.image} alt="" loading="eager" sizes="96px" />
        </span>
        <span className="mobile-trigger-copy">
          <span className="mono mobile-trigger-meta">
            <span>0{index + 1}</span>
            <span>{project.category}</span>
          </span>
          <strong className="mobile-trigger-title">{project.title}</strong>
        </span>
        <span className="mobile-trigger-toggle" aria-hidden="true" />
      </button>

      {/* Expanded hybrid showcase body */}
      <div
        id={panelBodyId}
        className="panel-collapse-shell"
        inert={bodyInert}
      >
        <div className="panel-showcase">
          <div className="panel-stage">
            <ProjectStage
              project={project}
              index={index}
              isActive={isActive}
              enable3D={layoutMode === "desktop" && isActive}
            />
          </div>

          <div className="panel-info">
            <div className="project-heading">
              <p className="mono">
                <span>0{index + 1}</span>
                {project.category}
              </p>
              <ViewTransition name={`project-title-${project.slug}`} share="morph" default="none">
                <h3>
                  <Link className="project-link" href={href}>
                    <span>{project.title}</span>
                    <Arrow />
                  </Link>
                </h3>
              </ViewTransition>
            </div>

            <div className="project-copy">
              <ProjectNotes
                summary={project.summary}
                sections={project.sections}
                architecture={project.architecture}
              />
            </div>

            <div className="project-footer">
              <ul className="project-stack" aria-label="Technologies">
                {project.technologies.map(tool => (
                  <li key={tool}>
                    <StackMark tool={tool} />
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
              <div className="project-destinations">
                <Link className="project-case-link" href={href}>
                  Case study <Arrow />
                </Link>
                {project.links.map(link => {
                  const external = link.href.startsWith("http");
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noreferrer" : undefined}
                    >
                      {link.label} <Arrow />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
