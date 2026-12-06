import { gsap } from "gsap";
import { springValue, styleEffect } from "motion";
import styles from "./home-pointer-effects.module.css";

const columns = 8;
const rows = 5;

function magnetize(button: HTMLElement, signal: AbortSignal) {
  const label = button.firstElementChild as HTMLElement;
  const spring = { stiffness: 330, damping: 30, mass: .55 };
  const x = springValue<number>(0, spring);
  const y = springValue<number>(0, spring);
  const unbind = styleEffect(label, { x, y });

  function release() {
    x.set(0);
    y.set(0);
  }
  button.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || event.buttons) return release();
    const box = button.getBoundingClientRect();
    x.set((event.clientX - box.left - box.width / 2) * .075);
    y.set((event.clientY - box.top - box.height / 2) * .13);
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
    label.style.removeProperty("transform");
    label.style.removeProperty("translate");
  };
}

export function installPointerMotion(main: HTMLElement, glow: HTMLElement) {
  const hero = main.querySelector<HTMLElement>(".hero")!;
  const frame = hero.querySelector<HTMLElement>(".identity-frame")!;
  const stage = hero.querySelector<HTMLElement>(".identity-stage")!;
  const orbit = hero.querySelector<HTMLElement>(".orbit")!;
  const events = new AbortController();
  const { signal } = events;
  const magnets = Array.from(hero.querySelectorAll<HTMLElement>("[data-magnetic]"), button => magnetize(button, signal));

  const dust = document.createElement("div");
  const rim = document.createElement("div");
  dust.className = styles.dust;
  rim.className = styles.rim;
  dust.setAttribute("aria-hidden", "true");
  rim.setAttribute("aria-hidden", "true");
  hero.prepend(dust);
  frame.prepend(rim);

  let pendingFrame = 0;
  const context = gsap.context(() => {
    // Reuse tween instances across pointer samples. GSAP sleeps after their eased motion settles.
    const follow = (element: HTMLElement, property: string, duration = .42) =>
      gsap.quickTo(element, property, { duration, ease: "power3.out" });

    const cards = new Map(Array.from(main.querySelectorAll<HTMLElement>(".project-slot"), slot => {
      const card = slot.querySelector<HTMLElement>(".project-row")!;
      return [slot, {
        pitch: follow(card, "rotationX"), yaw: follow(card, "rotationY"),
        edge: follow(card, "--edge-position"),
      }] as const;
    }));
    let hoveredSlot: HTMLElement | null = null;
    let tiltedSlot: HTMLElement | null = null;
    function releaseCard() {
      if (!tiltedSlot) return;
      const motion = cards.get(tiltedSlot)!;
      motion.pitch(0);
      motion.yaw(0);
      tiltedSlot.removeAttribute("data-tilted");
      tiltedSlot = null;
    }

    const particles = Array.from({ length: columns * rows }, (_, index) => {
      const u = (index % columns + .5) / columns;
      const v = (Math.floor(index / columns) + .5) / rows;
      const dot = document.createElement("i");
      dot.style.left = `${u * 100}%`;
      dot.style.top = `${v * 100}%`;
      dust.append(dot);
      return { u, v, displaced: false, moveX: follow(dot, "x"), moveY: follow(dot, "y") };
    });
    gsap.set(rim, { transformPerspective: 650 });
    const rotateX = follow(rim, "rotationX");
    const rotateY = follow(rim, "rotationY");
    const orbitX = follow(orbit, "x", .6);
    const orbitY = follow(orbit, "y", .6);
    const glowX = follow(glow, "x", .25);
    const glowY = follow(glow, "y", .25);
    const glowOpacity = follow(glow, "opacity", .3);
    const dustOpacity = follow(dust, "opacity");
    const rimOpacity = follow(rim, "opacity");

    let clientX = 0;
    let clientY = 0;
    let showing = false;
    let inHero = false;

    function leaveHero() {
      if (!inHero) return;
      inHero = false;
      dustOpacity(0);
      rimOpacity(0);
      rotateX(0);
      rotateY(0);
      orbitX(0);
      orbitY(0);
      for (const dot of particles) {
        if (!dot.displaced) continue;
        dot.displaced = false;
        dot.moveX(0);
        dot.moveY(0);
      }
    }

    function draw() {
      pendingFrame = 0;
      if (hoveredSlot !== tiltedSlot) releaseCard();
      if (hoveredSlot) {
        const bounds = hoveredSlot.getBoundingClientRect();
        const horizontal = gsap.utils.clamp(-1, 1, (clientX - bounds.left) / bounds.width * 2 - 1);
        const vertical = gsap.utils.clamp(-1, 1, (clientY - bounds.top) / bounds.height * 2 - 1);
        const motion = cards.get(hoveredSlot)!;
        if (!tiltedSlot) hoveredSlot.setAttribute("data-tilted", "");
        tiltedSlot = hoveredSlot;
        motion.pitch(-vertical * 1.8);
        motion.yaw(horizontal * 1.8);
        motion.edge(50 + horizontal * 50);
      }
      const box = hero.getBoundingClientRect();
      const x = clientX - box.left;
      const y = clientY - box.top;
      const withinHero = x >= 0 && x <= box.width && y >= 0 && y <= box.height;
      const stageBox = withinHero ? stage.getBoundingClientRect() : null;
      glowX(clientX, showing ? undefined : clientX);
      glowY(clientY, showing ? undefined : clientY);
      if (!showing) glowOpacity(1);
      showing = true;
      if (!stageBox) return leaveHero();

      if (!inHero) dustOpacity(.75);
      inHero = true;
      const dx = x / box.width * 2 - 1;
      const dy = y / box.height * 2 - 1;
      orbitX(dx * 7);
      orbitY(dy * 5);

      const localX = (clientX - stageBox.left) / stageBox.width * 2 - 1;
      const localY = (clientY - stageBox.top) / stageBox.height * 2 - 1;
      const overFrame = Math.abs(localX) <= 1 && Math.abs(localY) <= 1;
      rimOpacity(overFrame ? .9 : 0);
      rotateX(overFrame ? -localY * 4 : 0);
      rotateY(overFrame ? localX * 4 : 0);

      for (const dot of particles) {
        const ax = dot.u * box.width - x;
        const ay = dot.v * box.height - y;
        const distance = Math.hypot(ax, ay);
        if (distance >= 145 && !dot.displaced) continue;
        dot.displaced = distance < 145;
        const push = 18 * Math.max(0, 1 - distance / 145) ** 2 / Math.max(1, distance);
        dot.moveX(ax * push);
        dot.moveY(ay * push);
      }
    }

    function hide() {
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      hoveredSlot = null;
      releaseCard();
      if (showing) glowOpacity(0);
      showing = false;
      leaveHero();
    }

    main.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || event.buttons) return hide();
      hoveredSlot = event.target instanceof Element ? event.target.closest(".project-slot") : null;
      clientX = event.clientX;
      clientY = event.clientY;
      if (!pendingFrame) pendingFrame = requestAnimationFrame(draw);
    }, { signal, passive: true });
    main.addEventListener("pointerleave", hide, { signal });
    main.addEventListener("pointercancel", hide, { signal });
    window.addEventListener("scroll", hide, { signal, passive: true });
    window.addEventListener("blur", hide, { signal });
    window.addEventListener("keydown", hide, { signal });
    document.addEventListener("visibilitychange", hide, { signal });
    return () => tiltedSlot?.removeAttribute("data-tilted");
  });

  return () => {
    events.abort();
    cancelAnimationFrame(pendingFrame);
    magnets.forEach(cleanup => cleanup());
    context.revert();
    dust.remove();
    rim.remove();
  };
}
