import { gsap } from "gsap";
import { springValue, styleEffect } from "motion";

export function magnetize(button: HTMLElement, target: HTMLElement) {
  const events = new AbortController();
  const { signal } = events;

  const spring = { stiffness: 310, damping: 22, mass: 0.58 };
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

function installHeroPointerMotion(hero: HTMLElement) {
  const backdrop = hero.querySelector<HTMLElement>(".hero-backdrop");
  const events = new AbortController();
  const { signal } = events;

  const bgSpring = { stiffness: 140, damping: 24, mass: 0.9 };

  const bx = springValue<number>(0, bgSpring);
  const by = springValue<number>(0, bgSpring);

  const unbindBackdrop = backdrop
    ? styleEffect(backdrop, {
        x: bx,
        y: by,
      })
    : undefined;

  let frame = 0;
  let mouseX = 0;
  let mouseY = 0;

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    hero.removeAttribute("data-pointer-active");
    hero.style.removeProperty("--hero-cursor-x");
    hero.style.removeProperty("--hero-cursor-y");
    bx.set(0);
    by.set(0);
  }

  function update() {
    frame = 0;
    if (!hero.isConnected) return clear();
    const bounds = hero.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const localX = gsap.utils.clamp(0, bounds.width, mouseX - bounds.left);
    const localY = gsap.utils.clamp(0, bounds.height, mouseY - bounds.top);
    const nx = localX / bounds.width;
    const ny = localY / bounds.height;
    const dx = nx - 0.5;
    const dy = ny - 0.5;

    hero.style.setProperty("--hero-cursor-x", `${localX.toFixed(1)}px`);
    hero.style.setProperty("--hero-cursor-y", `${localY.toFixed(1)}px`);
    hero.setAttribute("data-pointer-active", "");

    // Shift the background subtly opposite the cursor.
    bx.set(-dx * 8);
    by.set(-dy * 6);

  }

  hero.addEventListener(
    "pointermove",
    event => {
      if (event.pointerType !== "mouse" || event.buttons) return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    },
    { signal, passive: true },
  );
  hero.addEventListener("pointerleave", clear, { signal });
  hero.addEventListener("pointercancel", clear, { signal });
  window.addEventListener("blur", clear, { signal });
  window.addEventListener("scroll", clear, { signal, passive: true });

  return () => {
    clear();
    events.abort();
    unbindBackdrop?.();
    bx.destroy();
    by.destroy();
    if (backdrop) {
      backdrop.style.removeProperty("transform");
      backdrop.style.removeProperty("translate");
    }
  };
}

export function installPointerMotion(root: HTMLElement) {
  const events = new AbortController();
  const hero = root.querySelector<HTMLElement>("#home.hero-stage");
  const teardownHero = hero ? installHeroPointerMotion(hero) : undefined;

  // Delegation handles localized element optics (buttons, stack items, cards, portrait edges).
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
    if (surface?.dataset.optics === "skill" || surface?.dataset.optics === "project") {
      surface.style.removeProperty("--tilt-x");
      surface.style.removeProperty("--tilt-y");
      surface.style.removeProperty("--px");
      surface.style.removeProperty("--py");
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
    } else if (surface.dataset.optics === "project") {
      surface.style.setProperty("--tilt-x", `${((0.5 - y) * 2.4).toFixed(2)}deg`);
      surface.style.setProperty("--tilt-y", `${((x - 0.5) * 2.4).toFixed(2)}deg`);
      surface.style.setProperty("--px", `${((x - 0.5) * 14).toFixed(1)}px`);
      surface.style.setProperty("--py", `${((y - 0.5) * 10).toFixed(1)}px`);
    }
    surface.setAttribute("data-lit", "");
  }
  const options = { signal: events.signal, passive: true };
  root.addEventListener(
    "pointermove",
    event => {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const next = event.target.closest<HTMLElement>('[data-optics]:not([data-optics="hero"])');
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
    teardownHero?.();
    events.abort();
  };
}
