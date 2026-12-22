"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type Mode = { label: string; title: string; description: string };

type PortraitContextValue = {
  activeMode: number;
  modeLabel: string;
  reconstructNonce: number;
  triggerReconstruct: () => void;
};

const PortraitContext = createContext<PortraitContextValue>({
  activeMode: 0,
  modeLabel: "Builder",
  reconstructNonce: 0,
  triggerReconstruct: () => {},
});

export function usePortraitState() {
  return useContext(PortraitContext);
}

export function ReconstructButton() {
  const { triggerReconstruct } = usePortraitState();
  return (
    <button
      type="button"
      className="reconstruct-btn chip"
      onClick={triggerReconstruct}
      title="Replay GPU pixel reconstruction"
      aria-label="Replay portrait pixel reconstruction"
    >
      <span className="symbol" aria-hidden="true">grain</span>
      Reconstruct
    </button>
  );
}

export function PortraitPanel({ modes, children }: { modes: Mode[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [reconstructNonce, setReconstructNonce] = useState(0);

  function selectMode(index: number) {
    setActive(index);
    setReconstructNonce(n => n + 1);
  }

  function triggerReconstruct() {
    setReconstructNonce(n => n + 1);
  }

  return (
    <PortraitContext.Provider
      value={{
        activeMode: active,
        modeLabel: modes[active]?.label ?? "Builder",
        reconstructNonce,
        triggerReconstruct,
      }}
    >
      <figure className="portrait-card glass">
        <div className="panel-line">
          <span className="label muted">Portrait // Om Patil</span>
          <div className="switcher portrait-modes" role="group" aria-label="Portrait profile">
            {modes.map((item, index) => (
              <button key={item.label} type="button" aria-pressed={active === index} onClick={() => selectMode(index)}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
        {children}
        <figcaption className="inset" aria-live="polite">
          <p className="label">{modes[active].title}</p>
          <p>{modes[active].description}</p>
        </figcaption>
      </figure>
    </PortraitContext.Provider>
  );
}
