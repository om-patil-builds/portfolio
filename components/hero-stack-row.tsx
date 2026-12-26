"use client";

import type { MouseEvent } from "react";

const HERO_STACK = [
  "React.js",
  "Next.js",
  "Node.js",
  "Express.js",
  "MongoDB",
  "MySQL",
  "Tailwind CSS",
  "Cloudflare",
];

function selectSkill(skill: string) {
  window.dispatchEvent(new CustomEvent("portfolio:select-skill", { detail: { skill } }));
}

export function HeroStackRow() {
  function openSkill(event: MouseEvent<HTMLAnchorElement>, name: string) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const stack = document.getElementById("stack");
    if (!stack) return;
    event.preventDefault();
    const href = event.currentTarget.href;
    if (location.href !== href) history.pushState(null, "", href);
    selectSkill(name);
    requestAnimationFrame(() => {
      const detail = document.getElementById("detail");
      const target = detail && matchMedia("(max-width: 720px)").matches ? detail : stack;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div className="hero-stack-row" aria-label="Core technology stack">
      <span className="hero-stack-label">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="4 17 10 11 4 5" />
          <line x1="12" y1="19" x2="20" y2="19" />
        </svg>
        <span>Stack:</span>
      </span>
      {HERO_STACK.map((name, index) => (
        <span key={name} className="hero-stack-item">
          <a
            href={`/?skill=${encodeURIComponent(name)}#stack`}
            className="hero-stack-chip"
            onClick={event => openSkill(event, name)}
          >
            <span className="hero-stack-pill">{name}</span>
          </a>
          {index < HERO_STACK.length - 1 && (
            <span className="hero-stack-slash" aria-hidden="true">/</span>
          )}
        </span>
      ))}
    </div>
  );
}
