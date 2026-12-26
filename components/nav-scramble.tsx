"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";

const GLYPHS = ["0", "1", "/", "·", "-"] as const;
const SCRAMBLE_MEDIA = "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)";

export function useNavScramble(text: string) {
  const liveRef = useRef<HTMLSpanElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    const node = liveRef.current;
    return () => {
      tweenRef.current?.kill();
      tweenRef.current = null;
      if (node) node.textContent = text;
    };
  }, [text]);

  const trigger = useCallback(() => {
    const node = liveRef.current;
    if (!node || !matchMedia(SCRAMBLE_MEDIA).matches) return;

    tweenRef.current?.kill();
    const chars = Array.from(text);
    const length = chars.length;
    if (!length) return;

    const duration = Math.min(0.46, Math.max(0.32, 0.28 + length * 0.022));
    const proxy = { progress: 0 };
    let lastStep = -1;

    tweenRef.current = gsap.to(proxy, {
      progress: 1,
      duration,
      ease: "power2.out",
      onUpdate() {
        const tween = tweenRef.current;
        if (!tween || !node.isConnected) return;
        const step = Math.floor(tween.time() / 0.032);
        const settled = Math.floor(proxy.progress * length);
        if (step === lastStep && settled < length) return;
        lastStep = step;

        let out = "";
        for (let i = 0; i < length; i++) {
          const ch = chars[i];
          if (ch === " " || i < settled) {
            out += ch;
          } else {
            out += GLYPHS[(step + i * 2) % GLYPHS.length];
          }
        }
        if (node.textContent !== out) node.textContent = out;
      },
      onComplete() {
        if (node.isConnected) node.textContent = text;
        tweenRef.current = null;
      },
    });
  }, [text]);

  return { liveRef, trigger };
}

export function ScrambleLabel({
  text,
  liveRef,
}: {
  text: string;
  liveRef: RefObject<HTMLSpanElement | null>;
}) {
  return (
    <span className="nav-scramble">
      <span className="nav-scramble-sizer" aria-hidden="true">
        {text}
      </span>
      <span ref={liveRef} className="nav-scramble-live" aria-hidden="true">
        {text}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
