"use client";

import { useEffect, useRef, useState } from "react";
import { stackLayers } from "@/content/portfolio";
import type { StackLayerIndex } from "@/lib/skills-ecosystem";

export function StackConsole({
  activeLayer,
  onLayerChange,
}: {
  activeLayer?: StackLayerIndex;
  onLayerChange?: (layer: StackLayerIndex) => void;
}) {
  const [internalActive, setInternalActive] = useState<StackLayerIndex>(0);
  const active = activeLayer ?? internalActive;
  const output = useRef<HTMLSpanElement>(null);
  const previousActive = useRef<StackLayerIndex>(active);
  const interacted = useRef(false);
  const sample = stackLayers[active].sample;

  useEffect(() => {
    if (previousActive.current !== active) {
      previousActive.current = active;
      interacted.current = true;
    }

    const text = output.current;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!text || !interacted.current || preference.matches) return;

    // Keep punctuation and whitespace stable so wrapped, monospace lines retain their shape.
    const glyphs = "abcdef0123456789";
    let step = 0;
    function tick() {
      if (!text) return;
      const resolved = Math.floor((sample.length * step) / 6);
      text.textContent = Array.from(sample, (char, index) =>
        index >= resolved && /[a-z0-9]/i.test(char) ? glyphs[(index + step * 3) % glyphs.length] : char,
      ).join("");
      step++;
    }
    tick();
    const timer = window.setInterval(() => {
      tick();
      if (step > 6) finish();
    }, 36);
    function finish() {
      window.clearInterval(timer);
      if (text) text.textContent = sample;
    }
    preference.addEventListener("change", finish);
    return () => {
      finish();
      preference.removeEventListener("change", finish);
    };
  }, [active, sample]);

  function select(index: StackLayerIndex) {
    interacted.current = true;
    if (onLayerChange) {
      onLayerChange(index);
    } else if (active !== index) {
      setInternalActive(index);
    }
  }

  return (
    <div className="stack-console">
      <div className="console-controls" role="group" aria-label="Preview a stack layer">
        <span aria-hidden="true" className="console-prompt">
          ›_
        </span>
        {stackLayers.map((item, index) => (
          <button
            key={item.layer}
            type="button"
            aria-pressed={index === active}
            onClick={() => select(index as StackLayerIndex)}
          >
            {item.layer}
          </button>
        ))}
      </div>
      <p className="console-output">
        <span aria-hidden="true">❯ </span>
        <code>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {sample}
          </span>
          <span key={active} ref={output} aria-hidden="true">
            {sample}
          </span>
        </code>
      </p>
    </div>
  );
}
