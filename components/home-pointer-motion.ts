import { gsap } from "gsap";
import { springValue, styleEffect } from "motion";

export function magnetize(button: HTMLElement, target: HTMLElement) {
  const events = new AbortController();
  const { signal } = events;

  const spring = { stiffness: 295, damping: 21, mass: 0.62 };
  const x = springValue<number>(0, spring);
  const y = springValue<number>(0, spring);
  const unbind = styleEffect(target, { x, y });

  function release() {
    x.set(0);
    y.set(0);
  }

  button.addEventListener(
    "pointermove",
    event => {
      if (event.pointerType !== "mouse" || event.buttons) return release();
      const box = button.getBoundingClientRect();
      x.set(gsap.utils.clamp(-6, 6, (event.clientX - box.left - box.width / 2) * 0.085));
      y.set(gsap.utils.clamp(-4, 4, (event.clientY - box.top - box.height / 2) * 0.14));
    },
    { signal, passive: true },
  );
  button.addEventListener("pointerleave", release, { signal });
  button.addEventListener("pointercancel", release, { signal });
  button.addEventListener("pointerdown", release, { signal });
  window.addEventListener("blur", release, { signal });
  window.addEventListener("keydown", release, { signal });

  return () => {
    events.abort();
    unbind();
    x.destroy();
    y.destroy();
    target.style.removeProperty("transform");
    target.style.removeProperty("translate");
  };
}

export function installPointerMotion(root: HTMLElement) {
  const events = new AbortController();

  // Delegation also covers service previews mounted after a selection.
  let surface: HTMLElement | null = null;
  let frame = 0;
  let mouseX = 0;
  let mouseY = 0;
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    surface?.removeAttribute("data-lit");
    surface?.style.removeProperty("--light-x");
    surface?.style.removeProperty("--light-y");
    if (surface?.dataset.optics === "skill") {
      surface.style.removeProperty("--tilt-x");
      surface.style.removeProperty("--tilt-y");
    }
    surface = null;
  }
  function update() {
    frame = 0;
    if (!surface?.isConnected) return clear();
    const bounds = surface.getBoundingClientRect();
    const x = (mouseX - bounds.left) / bounds.width;
    const y = (mouseY - bounds.top) / bounds.height;
    surface.style.setProperty("--light-x", `${(100 * x).toFixed(1)}%`);
    surface.style.setProperty("--light-y", `${(100 * y).toFixed(1)}%`);
    if (surface.dataset.optics === "skill") {
      surface.style.setProperty("--tilt-x", `${((0.5 - y) * 12).toFixed(1)}deg`);
      surface.style.setProperty("--tilt-y", `${((x - 0.5) * 12).toFixed(1)}deg`);
    }
    surface.setAttribute("data-lit", "");
  }
  const options = { signal: events.signal, passive: true };
  root.addEventListener(
    "pointermove",
    event => {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const next = event.target.closest<HTMLElement>("[data-optics]");
      if (surface !== next) clear();
      if (!next) return;
      surface = next;
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    },
    options,
  );
  root.addEventListener("pointerleave", clear, options);
  root.addEventListener("pointercancel", clear, options);
  window.addEventListener("blur", clear, options);
  window.addEventListener("scroll", clear, options);

  return () => {
    clear();
    events.abort();
  };
}
