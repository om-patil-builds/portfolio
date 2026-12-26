"use client";

import { useState } from "react";
import type { ArchitectureNode } from "@/content/portfolio";
import { Arrow } from "./mark";
import { ProjectArchitecture } from "./project-architecture";

const PIPELINE_ZONES = [
  "Client · Audio Thread",
  "Client · Energy Gate",
  "Server · Groq Whisper",
  "Server · GPT-OSS-20B",
  "Server · Neural TTS",
  "Client · PlaybackCursor",
];

function StageIcon({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="9" y="3" width="6" height="10" rx="3" />
          <path d="M6 10a6 6 0 0 0 12 0M12 16v5m-4 0h8" strokeLinecap="round" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M3 12h3l2-5 3 10 3-13 3 11 2-3h2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 6h16M4 12h10M4 18h14" strokeLinecap="round" />
          <circle cx="18" cy="12" r="2.2" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="M9 9h6M9 12h6M9 15h4" strokeLinecap="round" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M11 5 6 9H3v6h3l5 4V5Z" strokeLinejoin="round" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <polygon points="6 4 19 12 6 20 6 4" strokeLinejoin="round" />
          <path d="M20 5v14" strokeLinecap="round" />
        </svg>
      );
  }
}

function VoicePipelineVisualization({
  flow,
  onJumpToSection,
}: {
  flow: ArchitectureNode[];
  onJumpToSection: (sectionTitle: string) => void;
}) {
  const [selected, setSelected] = useState(0);
  const current = flow[selected] ?? flow[0];
  if (!current) return null;

  const bargeInHot = selected === 1 || selected === 3 || selected === 4 || selected === 5;
  const persistenceHot = selected === 2 || selected === 3 || selected === 5;

  return (
    <div className="voice-pipeline">
      <div className="voice-pipeline-lanes" aria-label="Microphone to audio playback signal pipeline">
        {flow.map((node, index) => {
          const isSelected = selected === index;
          return (
            <div key={node.step} className="voice-stage-item">
              <button
                type="button"
                className="voice-stage-card"
                aria-pressed={isSelected}
                onClick={() => setSelected(index)}
              >
                <div className="voice-stage-top">
                  <span className="mono voice-stage-num">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="voice-stage-icon">
                    <StageIcon index={index} />
                  </span>
                </div>
                <strong className="voice-stage-name">{node.step}</strong>
                <span className="voice-stage-stack">{node.stack}</span>
                <span className="mono voice-stage-zone">
                  {PIPELINE_ZONES[index] ?? "Pipeline stage"}
                </span>
              </button>
              {index < flow.length - 1 && (
                <span className="voice-stage-connector" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="voice-feedback-tracks" aria-label="Real-time control and fallback paths">
        <div className={`voice-track is-barge${bargeInHot ? " is-hot" : ""}`}>
          <span className="mono voice-track-badge">Barge-In Loop · VAD ↺ AbortController</span>
          <p>
            Speech onset at <strong>02 VAD</strong> fires an <code>AbortController</code> that
            cancels <strong>04 LLM</strong> generation, flushes <strong>05 TTS</strong> queues, and
            saves the <strong>06 Audio Playback</strong> position.
          </p>
        </div>
        <div className={`voice-track is-resilience${persistenceHot ? " is-hot" : ""}`}>
          <span className="mono voice-track-badge">Resilience · Fallbacks &amp; Recovery</span>
          <p>
            <strong>Express 5 + ws</strong> enforces daily quotas, silence gating, STT rate limits,
            and <strong>GPT-OSS-20B</strong> model fallback; <strong>PlaybackCursor</strong> state
            persists in <strong>MongoDB Atlas</strong> with in-memory fallback.
          </p>
        </div>
      </div>

      <div className="arch-detail inset" aria-live="polite">
        <div className="panel-line">
          <span className="label">
            Stage {String(selected + 1).padStart(2, "0")} · {current.step}
          </span>
          <span className="label teal">{current.stack}</span>
        </div>
        <p>{current.detail}</p>
        {current.sectionTitle && (
          <div className="voice-detail-actions">
            <button
              type="button"
              className="line voice-jump-btn"
              onClick={() => onJumpToSection(current.sectionTitle!)}
            >
              Read “{current.sectionTitle}” <Arrow direction="down" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CaseArchitectureSection({
  flow,
  pipelineKind,
}: {
  flow: ArchitectureNode[];
  pipelineKind?: "voice";
}) {
  function scrollToSection(title: string) {
    const id = `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "center",
    });
    el.setAttribute("data-highlighted", "");
    window.setTimeout(() => el.removeAttribute("data-highlighted"), 1400);
  }

  return (
    <section className="case-architecture glass" aria-labelledby="case-arch-heading">
      <div className="panel-line">
        <div>
          <p className="label">
            {pipelineKind === "voice" ? "Real-time audio & AI pipeline" : "System topology"}
          </p>
          <h2 id="case-arch-heading">Architecture flow</h2>
        </div>
        <span className="label teal">
          {pipelineKind === "voice" ? "Select a stage to inspect" : "Select a layer to jump"}
        </span>
      </div>
      {pipelineKind === "voice" ? (
        <VoicePipelineVisualization flow={flow} onJumpToSection={scrollToSection} />
      ) : (
        <ProjectArchitecture flow={flow} onSelectSection={scrollToSection} />
      )}
    </section>
  );
}
