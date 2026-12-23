"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const PortraitContext = createContext(0);

export function usePortraitState() {
  return useContext(PortraitContext);
}

export function PortraitPanel({ children }: { children: ReactNode }) {
  const [replay, setReplay] = useState(0);

  return (
    <PortraitContext.Provider value={replay}>
      <figure className="portrait-showcase">
        {children}
        <figcaption>
          <button className="reconstruct-control" onClick={() => setReplay(n => n + 1)}
            aria-label="Replay portrait pixel reconstruction">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M1 1h6v6H1zm0 8h6v6H1zm8 0h6v6H9zm0-7h4v4H9zm5-2h2v2h-2z"/>
            </svg>
            Replay effect
          </button>
        </figcaption>
      </figure>
    </PortraitContext.Provider>
  );
}
