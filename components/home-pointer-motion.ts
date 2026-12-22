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

const GLASS_SELECTOR = ".glass, .inset, .header-inner, .project-row";

export function installPointerMotion(root: HTMLElement, glow: HTMLElement) {
  const events = new AbortController();
  const { signal } = events;
  const magnets = Array.from(root.querySelectorAll<HTMLElement>("[data-magnetic]"), button => magnetize(button, signal));

  let pendingFrame = 0;
  let activeGlass: HTMLElement | null = null;

  function clearGlassLight() {
    if (!activeGlass) return;
    activeGlass.removeAttribute("data-pointer-lit");
    activeGlass = null;
  }

  const context = gsap.context(() => {
    const follow = (element: HTMLElement, property: string, duration = 0.42) =>
      gsap.quickTo(element, property, { duration, ease: "power3.out" });

    const cards = new Map(
      Array.from(root.querySelectorAll<HTMLElement>(".project-slot"), slot => {
        const card = slot.querySelector<HTMLElement>(".project-row");
        if (!card) return null;
        return [
          slot,
          {
            pitch: follow(card, "rotationX"),
            yaw: follow(card, "rotationY"),
            edge: follow(card, "--edge-position", 0.35),
          },
        ] as const;
      }).filter((entry): entry is readonly [HTMLElement, { pitch: gsap.QuickToFunc; yaw: gsap.QuickToFunc; edge: gsap.QuickToFunc }] => entry !== null),
    );

    let hoveredSlot: HTMLElement | null = null;
    let tiltedSlot: HTMLElement | null = null;
    let hoveredGlass: HTMLElement | null = null;

    function releaseCard() {
      if (!tiltedSlot) return;
      const motion = cards.get(tiltedSlot);
      if (motion) {
        motion.pitch(0);
        motion.yaw(0);
        motion.edge(35);
      }
      tiltedSlot.removeAttribute("data-tilted");
      tiltedSlot = null;
    }

    const glowX = follow(glow, "x", 0.28);
    const glowY = follow(glow, "y", 0.28);
    const glowOpacity = follow(glow, "opacity", 0.32);
    let clientX = 0;
    let clientY = 0;
    let showing = false;

    function draw() {
      pendingFrame = 0;

      if (hoveredGlass !== activeGlass) clearGlassLight();
      if (hoveredGlass) {
        const rect = hoveredGlass.getBoundingClientRect();
        hoveredGlass.style.setProperty("--gx", `${(clientX - rect.left).toFixed(1)}px`);
        hoveredGlass.style.setProperty("--gy", `${(clientY - rect.top).toFixed(1)}px`);
        if (activeGlass !== hoveredGlass) {
          hoveredGlass.setAttribute("data-pointer-lit", "");
          activeGlass = hoveredGlass;
        }
      }

      if (hoveredSlot !== tiltedSlot) releaseCard();
      if (hoveredSlot) {
        const bounds = hoveredSlot.getBoundingClientRect();
        const horizontal = gsap.utils.clamp(-1, 1, ((clientX - bounds.left) / bounds.width) * 2 - 1);
        const vertical = gsap.utils.clamp(-1, 1, ((clientY - bounds.top) / bounds.height) * 2 - 1);
        const motion = cards.get(hoveredSlot);
        if (motion) {
          if (!tiltedSlot) hoveredSlot.setAttribute("data-tilted", "");
          tiltedSlot = hoveredSlot;
          motion.pitch(-vertical * 1.4);
          motion.yaw(horizontal * 1.4);
          motion.edge(50 + horizontal * 32);
        }
      }

      glowX(clientX, showing ? undefined : clientX);
      glowY(clientY, showing ? undefined : clientY);
      if (!showing) glowOpacity(1);
      showing = true;
    }

    function hide() {
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      hoveredSlot = null;
      hoveredGlass = null;
      clearGlassLight();
      releaseCard();
      if (showing) glowOpacity(0);
      showing = false;
    }

    window.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || event.buttons) return hide();
      const target = event.target instanceof Element ? event.target : null;
      hoveredSlot = target?.closest(".project-slot") ?? null;
      hoveredGlass = target?.closest(GLASS_SELECTOR) ?? null;
      clientX = event.clientX;
      clientY = event.clientY;
      if (!pendingFrame) pendingFrame = requestAnimationFrame(draw);
    }, { signal, passive: true });

    document.addEventListener("pointerleave", hide, { signal });
    window.addEventListener("pointercancel", hide, { signal });
    window.addEventListener("scroll", () => {
      hoveredSlot = null;
      hoveredGlass = null;
      clearGlassLight();
      releaseCard();
    }, { signal, passive: true });
    window.addEventListener("blur", hide, { signal });
    window.addEventListener("keydown", hide, { signal });
    document.addEventListener("visibilitychange", hide, { signal });

    return () => {
      clearGlassLight();
      tiltedSlot?.removeAttribute("data-tilted");
    };
  });

  return () => {
    events.abort();
    cancelAnimationFrame(pendingFrame);
    clearGlassLight();
    magnets.forEach(cleanup => cleanup());
    context.revert();
  };
}
