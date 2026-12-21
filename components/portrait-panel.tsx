"use client";

import { useState, type ReactNode } from "react";

type Mode = { label: string; title: string; description: string };
export function PortraitPanel({ modes, children }: { modes: Mode[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  return <figure className="portrait-card glass">
    <div className="panel-line"><span className="label muted">Portrait // Om Patil</span>
      <div className="switcher portrait-modes" role="group" aria-label="Portrait profile">{modes.map((item, index) =>
        <button key={item.label} aria-pressed={active === index} onClick={() => setActive(index)}>{item.label}</button>)}</div>
    </div>
    {children}
    <figcaption className="inset" aria-live="polite"><p className="label">{modes[active].title}</p><p>{modes[active].description}</p></figcaption>
  </figure>;
}
