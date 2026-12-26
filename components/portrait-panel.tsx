"use client";

import { useEffect, useRef, type ReactNode } from "react";

const POINTER_MOTION_QUERY =
  "(prefers-reduced-motion: no-preference) and (forced-colors: none)";

export function PortraitPanel({ children }: { children: ReactNode }) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const preference = matchMedia(POINTER_MOTION_QUERY);
    const events = new AbortController();
    const { signal } = events;

    const state = {
      inside: false,
      curX: 0.5,
      curY: 0.45,
      targetX: 0.5,
      targetY: 0.45,
      curTiltX: 0,
      curTiltY: 0,
      targetTiltX: 0,
      targetTiltY: 0,
      curHaloX: 0,
      curHaloY: 0,
      targetHaloX: 0,
      targetHaloY: 0,
      frame: 0,
      lastTime: 0,
    };

    function applyStyles() {
      if (!card) return;
      card.style.setProperty("--spot-x", `${(state.curX * 100).toFixed(2)}%`);
      card.style.setProperty("--spot-y", `${(state.curY * 100).toFixed(2)}%`);
      card.style.setProperty("--tilt-x", `${state.curTiltX.toFixed(3)}deg`);
      card.style.setProperty("--tilt-y", `${state.curTiltY.toFixed(3)}deg`);
      card.style.setProperty("--halo-x", `${state.curHaloX.toFixed(2)}px`);
      card.style.setProperty("--halo-y", `${state.curHaloY.toFixed(2)}px`);
    }

    function clearInlineMotion() {
      if (!card) return;
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      state.lastTime = 0;
      state.inside = false;
      state.curTiltX = state.curTiltY = state.targetTiltX = state.targetTiltY = 0;
      state.curHaloX = state.curHaloY = state.targetHaloX = state.targetHaloY = 0;
      card.removeAttribute("data-hovered");
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
      card.style.removeProperty("--halo-x");
      card.style.removeProperty("--halo-y");
      card.style.removeProperty("--spot-x");
      card.style.removeProperty("--spot-y");
    }

    function tick(now: number) {
      state.frame = 0;
      if (!card?.isConnected || !preference.matches) {
        clearInlineMotion();
        return;
      }

      const dt = state.lastTime ? Math.min(0.05, Math.max(0.001, (now - state.lastTime) / 1000)) : 0.016;
      state.lastTime = now;

      const rate = state.inside ? 12.5 : 7.5;
      const k = 1 - Math.exp(-dt * rate);

      state.curX += (state.targetX - state.curX) * k;
      state.curY += (state.targetY - state.curY) * k;
      state.curTiltX += (state.targetTiltX - state.curTiltX) * k;
      state.curTiltY += (state.targetTiltY - state.curTiltY) * k;
      state.curHaloX += (state.targetHaloX - state.curHaloX) * k;
      state.curHaloY += (state.targetHaloY - state.curHaloY) * k;

      applyStyles();

      const settled =
        !state.inside &&
        Math.abs(state.curTiltX) < 0.008 &&
        Math.abs(state.curTiltY) < 0.008 &&
        Math.abs(state.curHaloX) < 0.02 &&
        Math.abs(state.curHaloY) < 0.02;

      if (settled) {
        state.curTiltX = state.curTiltY = 0;
        state.curHaloX = state.curHaloY = 0;
        state.lastTime = 0;
        card.style.removeProperty("--tilt-x");
        card.style.removeProperty("--tilt-y");
        card.style.removeProperty("--halo-x");
        card.style.removeProperty("--halo-y");
      } else {
        state.frame = requestAnimationFrame(tick);
      }
    }

    function startLoop() {
      if (!state.frame) {
        state.lastTime = 0;
        state.frame = requestAnimationFrame(tick);
      }
    }

    function updateTargets(event: PointerEvent) {
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));

      if (!state.inside && Math.abs(state.curTiltX) < 0.05 && Math.abs(state.curTiltY) < 0.05) {
        state.curX = nx;
        state.curY = ny;
      }

      state.targetX = nx;
      state.targetY = ny;
      state.targetTiltX = (0.5 - ny) * 7.2;
      state.targetTiltY = (nx - 0.5) * 8.4;
      state.targetHaloX = (0.5 - nx) * 20;
      state.targetHaloY = (0.5 - ny) * 16;

      if (!state.inside) {
        state.inside = true;
        card.setAttribute("data-hovered", "");
      }
      startLoop();
    }

    function leave() {
      if (!card) return;
      state.inside = false;
      state.targetTiltX = 0;
      state.targetTiltY = 0;
      state.targetHaloX = 0;
      state.targetHaloY = 0;
      card.removeAttribute("data-hovered");
      startLoop();
    }

    card.addEventListener(
      "pointerenter",
      event => {
        if (event.pointerType !== "mouse" || !preference.matches) return;
        updateTargets(event);
      },
      { signal, passive: true },
    );

    card.addEventListener(
      "pointermove",
      event => {
        if (event.pointerType !== "mouse" || event.buttons || !preference.matches) return;
        updateTargets(event);
      },
      { signal, passive: true },
    );

    card.addEventListener("pointerleave", leave, { signal });
    card.addEventListener("pointercancel", leave, { signal });
    window.addEventListener("blur", leave, { signal });
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) clearInlineMotion();
      },
      { signal },
    );
    preference.addEventListener(
      "change",
      () => {
        if (!preference.matches) clearInlineMotion();
      },
      { signal },
    );

    return () => {
      events.abort();
      clearInlineMotion();
    };
  }, []);

  return (
    <div className="hero-portrait-wrap">
      <div ref={cardRef} className="hero-portrait-card">
        <div className="hero-portrait-halo" aria-hidden="true" />
        <div className="hero-portrait-frame portrait-pane">
          <div className="hero-portrait-spotlight-back" aria-hidden="true" />
          {children}
          <div className="hero-portrait-spotlight-front" aria-hidden="true" />
          <div className="hero-portrait-border-glow" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
