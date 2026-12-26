"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Arrow } from "./mark";

interface CertificateShowcaseProps {
  title: string;
  event: string;
  organizer: string;
  dates: string;
  result: string;
  pdfHref: string;
  thumbnailSrc: string;
}

function ExpandIcon() {
  return (
    <svg className="icon certificate-action-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ZoomIcon({ zoomed }: { zoomed: boolean }) {
  return (
    <svg className="icon certificate-action-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5M8 11h6" strokeLinecap="round" />
      {!zoomed && <path d="M11 8v6" strokeLinecap="round" />}
    </svg>
  );
}

export function CertificateShowcase({
  title,
  event,
  organizer,
  dates,
  result,
  pdfHref,
  thumbnailSrc,
}: CertificateShowcaseProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  function openPreview() {
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    setZoomed(false);
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });
  }

  function closePreview() {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }

  const dialog = (
    <dialog
      ref={dialogRef}
      className="certificate-dialog"
      data-lenis-prevent
      aria-labelledby="certificate-dialog-title"
      aria-describedby="certificate-dialog-meta"
      onClose={() => {
        setZoomed(false);
        restoreFocusRef.current?.focus();
      }}
      onClick={e => {
        if (e.target === dialogRef.current || e.target === stageRef.current) {
          closePreview();
        }
      }}
    >
      <div className="certificate-dialog-bar">
        <div className="certificate-dialog-heading">
          <p className="certificate-dialog-eyebrow mono">
            {organizer} · {dates}
          </p>
          <h3 id="certificate-dialog-title" className="certificate-dialog-title">
            {event}
          </h3>
          <p id="certificate-dialog-meta" className="sr-only">
            Certificate of excellence for {result}, {title}. Press Escape to close.
          </p>
        </div>
        <div className="certificate-dialog-controls">
          <button
            type="button"
            className="award-btn award-btn-secondary"
            aria-pressed={zoomed}
            onClick={() => setZoomed(prev => !prev)}
          >
            <ZoomIcon zoomed={zoomed} />
            <span>{zoomed ? "Fit view" : "Zoom in"}</span>
          </button>
          <a
            href={pdfHref}
            className="award-btn award-btn-secondary"
            target="_blank"
            rel="noreferrer"
          >
            <span>Open PDF</span>
            <Arrow />
          </a>
          <a href={pdfHref} className="award-btn award-btn-secondary" download>
            <span>Download</span>
            <Arrow direction="download" />
          </a>
          <button
            ref={closeBtnRef}
            type="button"
            className="certificate-dialog-close"
            onClick={closePreview}
            aria-label="Close certificate preview"
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      <div ref={stageRef} className="certificate-dialog-stage" data-zoomed={zoomed}>
        <div className="certificate-dialog-frame">
          <Image
            src={thumbnailSrc}
            width={1500}
            height={1060}
            alt={`Om Patil’s ${result.toLowerCase()} certificate for ${event}`}
            unoptimized
          />
        </div>
      </div>
    </dialog>
  );

  return (
    <figure className="certificate" data-reveal>
      <button
        type="button"
        className="certificate-preview"
        onClick={openPreview}
        data-optics="surface"
        aria-haspopup="dialog"
        aria-label={`Open fullscreen preview of Om Patil’s ${result.toLowerCase()} certificate for ${event}`}
      >
        <span className="certificate-frame">
          <Image
            src={thumbnailSrc}
            width={1500}
            height={1060}
            alt={`Om Patil’s ${result.toLowerCase()} certificate for ${event}`}
            unoptimized
          />
        </span>
        <span className="certificate-expand-pill mono" aria-hidden="true">
          <ExpandIcon />
          <span>Expand</span>
        </span>
      </button>

      <figcaption>
        <span className="mono">Certificate of excellence</span>
        <span className="mono">PDF · 1 page</span>
      </figcaption>

      <div className="certificate-actions">
        <button
          type="button"
          className="award-btn award-btn-primary"
          onClick={openPreview}
          aria-haspopup="dialog"
        >
          <ExpandIcon />
          <span>Preview</span>
        </button>
        <a
          href={pdfHref}
          className="award-btn award-btn-secondary"
          target="_blank"
          rel="noreferrer"
        >
          <span>Open PDF</span>
          <Arrow />
        </a>
        <a href={pdfHref} className="award-btn award-btn-ghost" download>
          <span>Download</span>
          <Arrow direction="download" />
        </a>
      </div>

      {isClient ? createPortal(dialog, document.body) : null}
    </figure>
  );
}
