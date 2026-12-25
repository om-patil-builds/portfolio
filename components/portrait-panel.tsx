"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// The square texture uses top-left coordinates, independent of the pane size.
export const shoulder = { x: 0.1, y: 0.73 };
export const portraitMotion = "(prefers-reduced-motion: no-preference) and (forced-colors: none)";
const PortraitContext = createContext<{
  replay: typeof shoulder | null;
  wireframe: boolean;
  setReliefReady: (ready: boolean) => void;
}>({ replay: null, wireframe: false, setReliefReady: () => {} });

export function usePortraitState() {
  return useContext(PortraitContext);
}

export function PortraitPanel({ children }: { children: ReactNode }) {
  const [replay, setReplay] = useState<typeof shoulder | null>(null);

  const [reliefReady, setReliefReady] = useState(false);
  const [wireframe, setWireframe] = useState(false);

  return (
    <PortraitContext.Provider value={{ replay, wireframe: reliefReady && wireframe, setReliefReady }}>
      <figure className="portrait">
        <div
          className="portrait-pane"
          data-optics="portrait"
          onPointerUp={event => {
            if (!event.isPrimary || event.button !== 0 || !matchMedia(portraitMotion).matches) return;
            const photo = event.currentTarget.querySelector("img");
            if (!photo || event.currentTarget.hasAttribute("data-unavailable")) return;
            const box = photo.getBoundingClientRect();
            setReplay({
              x: (event.clientX - box.left) / box.width,
              y: (event.clientY - box.top) / box.height,
            });
          }}
        >
          <div className="hero-light" aria-hidden="true" />
          {children}
        </div>
        <figcaption>
          <button
            className="reconstruct-control mono"
            onClick={() => setReplay({ ...shoulder })}
            aria-label="Replay effect — portrait pixel reconstruction"
          >
            <svg
              className="pixel-icon"
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M1 1h6v6H1zm0 8h6v6H1zm8 0h6v6H9zm0-7h4v4H9zm5-2h2v2h-2z" />
            </svg>
            Replay effect
          </button>
          <span className="mono">
            Fig. 01 <i /> {reliefReady ? (
              <button
                type="button"
                className="portrait-mode mono"
                title="Toggle jacket wireframe"
                aria-label="Jacket wireframe"
                aria-pressed={wireframe}
                onClick={() => setWireframe(value => !value)}
              >
                {wireframe ? "Wireframe" : "Portrait"}
              </button>
            ) : "Portrait"}
          </span>
        </figcaption>
      </figure>
    </PortraitContext.Provider>
  );
}
