"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { portraitMotion, shoulder, usePortraitState } from "./portrait-panel";
import { PORTRAIT_FRAGMENT_SHADER, PORTRAIT_VERTEX_SHADER } from "./shaders/portrait-reconstruct";

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function hexToRgbNormalized(
  hex: string,
  fallback: [number, number, number],
): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return Number.isNaN(r) ? fallback : [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    return Number.isNaN(r) ? fallback : [r, g, b];
  }
  return fallback;
}

const desktopQuery = "(min-width: 768px) and (hover: hover) and (pointer: fine)";

function subscribeMotion(update: () => void) {
  const media = matchMedia(portraitMotion);
  media.addEventListener("change", update);
  const size = matchMedia(desktopQuery);
  size.addEventListener("change", update);
  return () => {
    media.removeEventListener("change", update);
    size.removeEventListener("change", update);
  };
}

export function PortraitPixels() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { replay } = usePortraitState();
  const origin = useRef<typeof replay>(null);
  // Keep the static photo on small screens until the first tap or replay.
  const enabled = useSyncExternalStore(
    subscribeMotion,
    () => matchMedia(portraitMotion).matches && (replay !== null || matchMedia(desktopQuery).matches),
    () => false,
  );
  const triggerWaveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!replay) return;
    origin.current = replay;
    triggerWaveRef.current?.();
  }, [replay]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const optics = canvas?.parentElement;
    const panel = canvas?.closest(".portrait-pane") as HTMLElement | null;
    const photo = optics?.querySelector("img");
    if (!canvas || !optics || !panel || !photo) return;

    const finePointer = matchMedia("(pointer: fine) and (hover: hover)");

    const gl =
      canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: false }) ??
      canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false });

    if (!gl) {
      panel.setAttribute("data-unavailable", "");
      triggerWaveRef.current = null;
      return;
    }

    panel.removeAttribute("data-unavailable");
    const vs = compileShader(gl, gl.VERTEX_SHADER, PORTRAIT_VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, PORTRAIT_FRAGMENT_SHADER);
    const program = vs && fs ? gl.createProgram() : null;
    if (!vs || !fs || !program) {
      panel.setAttribute("data-unavailable", "");
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      panel.setAttribute("data-unavailable", "");
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }

    const quadBuffer = gl.createBuffer();
    const texture = gl.createTexture();
    if (!texture || !quadBuffer) {
      panel.setAttribute("data-unavailable", "");
      gl.deleteTexture(texture);
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    let textureReady = false;

    const uniforms = {
      uTexture: gl.getUniformLocation(program, "uTexture"),
      uWave: gl.getUniformLocation(program, "uWave"),
      uOrigin: gl.getUniformLocation(program, "uOrigin"),
      uPointer: gl.getUniformLocation(program, "uPointer"),
      uVelocityVec: gl.getUniformLocation(program, "uVelocityVec"),
      uLensAlpha: gl.getUniformLocation(program, "uLensAlpha"),
      uVelocity: gl.getUniformLocation(program, "uVelocity"),
      uPrimary: gl.getUniformLocation(program, "uPrimary"),
    };

    // The canvas owns this context. Only the interaction uniforms change per frame.
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(uniforms.uTexture, 0);
    gl.clearColor(0, 0, 0, 0);

    function syncThemeColors() {
      const style = getComputedStyle(document.documentElement);
      const accent = hexToRgbNormalized(style.getPropertyValue("--accent"), [0.576, 0, 0.043]);
      gl?.uniform3fv(uniforms.uPrimary, accent);
    }

    // The square texture and canvas share the same uncropped CSS box.
    function syncGeometry() {
      if (!canvas || !gl || !optics?.clientWidth) return;
      const width = optics.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, width < 400 ? 1.35 : 1.75);
      const size = Math.round(width * dpr);
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = size;
        canvas.height = size;
      }
      gl.viewport(0, 0, size, size);
      // WebGL's origin is bottom-left. Skip everything above the shoulders.
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, size, Math.ceil(size * 0.52));
    }

    function uploadTexture() {
      if (!gl || !photo || !photo.complete || !photo.naturalWidth || !texture) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
      textureReady = true;
      panel?.setAttribute("data-ready", "");
      syncGeometry();
    }

    let waveProgress = -1;
    let waveStart = 0;
    let bootTimer = 0;
    let pendingPointer: PointerEvent | null = null;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const velVec = { x: 0, y: 0 };
    let lensAlpha = 0;
    let targetLens = 0;
    let velocity = 0;
    let lastPointerTime = 0;
    let frame = 0;
    let lastFrame = 0;
    let disposed = false;

    function startLoop() {
      if (!frame && !disposed) {
        lastFrame = 0;
        frame = requestAnimationFrame(render);
      }
    }

    function startWave() {
      if (!textureReady || !panel || !gl || document.hidden) return;
      const bounds = panel.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
      window.clearTimeout(bootTimer);
      const { x, y } = origin.current ?? shoulder;
      gl.uniform2f(uniforms.uOrigin, x, Math.max(0.52, y));
      panel.setAttribute("data-reconstructing", "");
      waveStart = performance.now();
      waveProgress = -0.18;
      startLoop();
    }

    triggerWaveRef.current = startWave;

    // Coalesce high-frequency pointer events into one layout read per rendered frame.
    function trackPointer(event: PointerEvent, now: number) {
      const rect = photo?.getBoundingClientRect();
      if (!rect?.width || !rect.height) return;
      const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      if (lensAlpha < 0.003) {
        pointer.x = pointer.tx = nx;
        pointer.y = pointer.ty = ny;
      }
      const dx = nx - pointer.tx;
      const dy = ny - pointer.ty;
      const speed = Math.hypot(dx, dy) * 20;
      velocity = Math.min(2.4, velocity * 0.55 + speed);
      velVec.x = Math.max(-1.4, Math.min(1.4, velVec.x * 0.55 + dx * 28));
      velVec.y = Math.max(-1.4, Math.min(1.4, velVec.y * 0.55 + dy * 28));
      pointer.tx = nx;
      pointer.ty = ny;
      targetLens = Math.min(1, 0.56 + velocity * 0.25);
      lastPointerTime = now;
    }

    function render(now: number) {
      frame = 0;
      if (disposed || !gl || !textureReady) return;

      const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016;
      lastFrame = now;

      if (waveProgress >= -0.2) {
        const t = Math.min(1, Math.max(0, (now - waveStart) / 1080));
        const eased = t + 0.25 * t * (1 - t);
        waveProgress = t === 1 ? -1 : -0.18 + eased * 1.36;
        if (t === 1) panel?.removeAttribute("data-reconstructing");
      }

      if (pendingPointer) {
        trackPointer(pendingPointer, now);
        pendingPointer = null;
      } else if (now - lastPointerTime > 165) {
        targetLens = 0;
      }

      const lerpFactor = 1 - Math.exp(-dt * 12);
      pointer.x += (pointer.tx - pointer.x) * lerpFactor;
      pointer.y += (pointer.ty - pointer.y) * lerpFactor;
      const decayRate = targetLens > lensAlpha ? 19 : 6.8;
      lensAlpha += (targetLens - lensAlpha) * (1 - Math.exp(-dt * decayRate));
      const velDecay = Math.exp(-dt * 6.5);
      velocity *= velDecay;
      velVec.x *= velDecay;
      velVec.y *= velDecay;

      gl.clear(gl.COLOR_BUFFER_BIT);

      const waveActive = waveProgress >= -0.2 && waveProgress <= 1.25;
      if (waveActive || lensAlpha > 0.003) {
        gl.uniform1f(uniforms.uWave, waveProgress);
        gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
        gl.uniform2f(uniforms.uVelocityVec, velVec.x, velVec.y);
        gl.uniform1f(uniforms.uLensAlpha, lensAlpha);
        gl.uniform1f(uniforms.uVelocity, velocity);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        frame = requestAnimationFrame(render);
      } else {
        lastFrame = 0;
      }
    }

    syncThemeColors();
    syncGeometry();

    if (photo.complete && photo.naturalWidth) {
      uploadTexture();
      if (origin.current) startWave();
      else bootTimer = window.setTimeout(startWave, 320);
    }

    const events = new AbortController();
    const { signal } = events;

    photo.addEventListener(
      "load",
      () => {
        uploadTexture();
        startWave();
      },
      { signal },
    );

    panel.addEventListener(
      "pointermove",
      event => {
        if (!finePointer.matches || !textureReady || event.pointerType !== "mouse") return;
        pendingPointer = event;
        startLoop();
      },
      { signal, passive: true },
    );

    const clearLens = () => {
      pendingPointer = null;
      targetLens = 0;
    };
    panel.addEventListener("pointerleave", clearLens, { signal });
    panel.addEventListener("pointercancel", clearLens, { signal });

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      waveProgress = -1;
      clearLens();
      window.clearTimeout(bootTimer);
      lensAlpha = 0;
      panel.removeAttribute("data-reconstructing");
      gl.clear(gl.COLOR_BUFFER_BIT);
    };

    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) reset();
      },
      { signal },
    );

    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) reset();
    });
    visibility.observe(panel);
    const resizeObserver = new ResizeObserver(syncGeometry);
    resizeObserver.observe(optics);

    const themeObserver = new MutationObserver(syncThemeColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      reset();
      disposed = true;
      panel.removeAttribute("data-ready");
      window.clearTimeout(bootTimer);
      triggerWaveRef.current = null;
      events.abort();
      resizeObserver.disconnect();
      visibility.disconnect();
      themeObserver.disconnect();
      cancelAnimationFrame(frame);
      gl.deleteTexture(texture);
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [enabled]);

  return (
    <canvas ref={canvasRef} className="portrait-dissolve" aria-hidden="true" width={1} height={1} />
  );
}
