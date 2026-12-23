"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

type Mode = {
  label: string;
  eyebrow: string;
  context: string;
  title: string;
  description: string;
};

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

function ApertureLatticeIcon({ spins }: { spins: number }) {
  return (
    <motion.svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      animate={{ rotate: spins * 90 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
    >
      <rect x="2.25" y="2.25" width="4.2" height="4.2" rx="1" stroke="currentColor" strokeWidth="1.35" />
      <rect x="9.55" y="2.25" width="4.2" height="4.2" rx="1" fill="currentColor" opacity="0.9" />
      <rect x="2.25" y="9.55" width="4.2" height="4.2" rx="1" fill="currentColor" opacity="0.5" />
      <rect x="9.55" y="9.55" width="4.2" height="4.2" rx="1" stroke="currentColor" strokeWidth="1.35" />
    </motion.svg>
  );
}

export function PortraitPanel({ modes, children }: { modes: Mode[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [reconstructNonce, setReconstructNonce] = useState(0);
  const showcaseRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = showcaseRef.current;
    const stageEl = root?.querySelector<HTMLElement>(".portrait-stage");
    const frameNode = root?.querySelector<HTMLElement>(".portrait-frame");
    const opticsNode = root?.querySelector<HTMLElement>(".portrait-optics");
    if (!stageEl || !frameNode || !opticsNode) return;

    const motionOk = matchMedia(
      "(min-width: 768px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)",
    );
    if (!motionOk.matches) return;

    const stage = stageEl;
    const frameEl = frameNode;
    const opticsEl = opticsNode;

    let rx = 0;
    let ry = 0;
    let ox = 0;
    let oy = 0;
    let lx = 50;
    let ly = 22;

    let trx = 0;
    let tryAngle = 0;
    let tox = 0;
    let toy = 0;
    let tlx = 50;
    let tly = 22;

    let scale = 1;
    let targetScale = 1;
    let raf = 0;

    function tick() {
      raf = 0;
      const k = 0.11;
      rx += (trx - rx) * k;
      ry += (tryAngle - ry) * k;
      ox += (tox - ox) * k;
      oy += (toy - oy) * k;
      lx += (tlx - lx) * k;
      ly += (tly - ly) * k;
      scale += (targetScale - scale) * k;

      frameEl.style.setProperty("--rx", `${rx.toFixed(3)}deg`);
      frameEl.style.setProperty("--ry", `${ry.toFixed(3)}deg`);
      frameEl.style.setProperty("--lx", `${lx.toFixed(1)}%`);
      frameEl.style.setProperty("--ly", `${ly.toFixed(1)}%`);
      opticsEl.style.transform = `translate3d(${ox.toFixed(2)}px, ${oy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

      const settled =
        Math.abs(trx - rx) < 0.008 &&
        Math.abs(tryAngle - ry) < 0.008 &&
        Math.abs(tox - ox) < 0.02 &&
        Math.abs(toy - oy) < 0.02 &&
        Math.abs(targetScale - scale) < 0.0004;

      if (!settled) {
        raf = requestAnimationFrame(tick);
      } else if (targetScale === 1) {
        opticsEl.style.removeProperty("transform");
      }
    }

    function schedule() {
      if (!raf && motionOk.matches) raf = requestAnimationFrame(tick);
    }

    const onMove = (event: PointerEvent) => {
      if (!motionOk.matches || event.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));
      trx = -ny * 4.2;
      tryAngle = nx * 5.2;
      tox = -nx * 8.5;
      toy = -ny * 7.0;
      tlx = (nx + 0.5) * 100;
      tly = (ny + 0.5) * 100;
      targetScale = 1.018;
      frameEl.setAttribute("data-tilted", "");
      schedule();
    };

    const onLeave = () => {
      trx = 0;
      tryAngle = 0;
      tox = 0;
      toy = 0;
      tlx = 50;
      tly = 22;
      targetScale = 1;
      frameEl.removeAttribute("data-tilted");
      schedule();
    };

    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("pointercancel", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("pointercancel", onLeave);
      window.removeEventListener("blur", onLeave);
      frameEl.removeAttribute("data-tilted");
      frameEl.style.removeProperty("--rx");
      frameEl.style.removeProperty("--ry");
      frameEl.style.removeProperty("--lx");
      frameEl.style.removeProperty("--ly");
      opticsEl.style.removeProperty("transform");
    };
  }, []);

  function selectMode(index: number) {
    setActive(index);
    setReconstructNonce(n => n + 1);
  }

  function triggerReconstruct() {
    setReconstructNonce(n => n + 1);
  }

  const current = modes[active] ?? modes[0];

  return (
    <MotionConfig reducedMotion="user">
      <PortraitContext.Provider
        value={{
          activeMode: active,
          modeLabel: current?.label ?? "Builder",
          reconstructNonce,
          triggerReconstruct,
        }}
      >
        <figure ref={showcaseRef} className="portrait-showcase">
          {children}
          <figcaption className="portrait-dock">
            <div className="portrait-dock-bar">
              <div className="portrait-modes" role="group" aria-label="Portrait profile">
                {modes.map((item, index) => {
                  const selected = active === index;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => selectMode(index)}
                    >
                      {selected && (
                        <motion.span
                          layoutId="portrait-active-pill"
                          className="portrait-mode-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.72 }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="portrait-mode-label">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="reconstruct-control"
                onClick={triggerReconstruct}
                title="Replay GPU pixel reconstruction"
                aria-label="Replay portrait pixel reconstruction"
              >
                <ApertureLatticeIcon spins={reconstructNonce} />
              </button>
            </div>

            <div className="portrait-caption" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.label}
                  className="portrait-caption-inner"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="portrait-caption-meta">
                    <span className="portrait-caption-dot" aria-hidden="true" />
                    <span className="portrait-caption-eyebrow">{current.eyebrow}</span>
                    <span className="portrait-caption-context">{current.context}</span>
                  </div>
                  <p className="portrait-caption-title">{current.title}</p>
                  <p className="portrait-caption-body">{current.description}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </figcaption>
        </figure>
      </PortraitContext.Provider>
    </MotionConfig>
  );
}
