import { gsap } from "gsap";
import { springValue, styleEffect } from "motion";

function magnetize(button: HTMLElement, signal: AbortSignal) {
  const target = (button.querySelector<HTMLElement>(".magnetic-inner") ?? button.firstElementChild) as HTMLElement | null;
  if (!target) return () => {};

  const spring = { stiffness: 320, damping: 28, mass: 0.55 };
  const x = springValue<number>(0, spring);
  const y = springValue<number>(0, spring);
  const unbind = styleEffect(target, { x, y });

  function release() {
    x.set(0);
    y.set(0);
  }

  button.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || event.buttons) return release();
    const box = button.getBoundingClientRect();
    x.set(gsap.utils.clamp(-6, 6, (event.clientX - box.left - box.width / 2) * 0.085));
    y.set(gsap.utils.clamp(-4, 4, (event.clientY - box.top - box.height / 2) * 0.14));
  }, { signal, passive: true });
  button.addEventListener("pointerleave", release, { signal });
  button.addEventListener("pointercancel", release, { signal });
  button.addEventListener("pointerdown", release, { signal });
  window.addEventListener("blur", release, { signal });
  window.addEventListener("keydown", release, { signal });

  return () => {
    unbind();
    x.destroy();
    y.destroy();
    target.style.removeProperty("transform");
    target.style.removeProperty("translate");
  };
}

export function installPointerMotion(root: HTMLElement) {
  const events = new AbortController();
  const magnets = Array.from(root.querySelectorAll<HTMLElement>("[data-magnetic]"), button =>
    magnetize(button, events.signal),
  );
  return () => {
    events.abort();
    magnets.forEach(release => release());
  };
}
