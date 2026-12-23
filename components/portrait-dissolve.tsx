"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePortraitState } from "./portrait-panel";
import {
  PORTRAIT_FRAGMENT_SHADER,
  PORTRAIT_VERTEX_SHADER,
} from "./shaders/portrait-reconstruct";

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

function hexToRgbNormalized(hex: string, fallback: [number, number, number]): [number, number, number] {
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

const motionQuery = "(min-width: 768px) and (prefers-reduced-motion: no-preference) and (forced-colors: none)";

function subscribeMotion(update: () => void) {
  const media = matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

export function PortraitDissolve() {
  const enabled = useSyncExternalStore(subscribeMotion, () => matchMedia(motionQuery).matches, () => false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reconstructNonce = usePortraitState();
  const triggerWaveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (reconstructNonce > 0) {
      triggerWaveRef.current?.();
    }
  }, [reconstructNonce]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const optics = canvas?.parentElement;
    const panel = canvas?.closest(".portrait-pane") as HTMLElement | null;
    const photo = optics?.querySelector("img");
    if (!canvas || !panel || !photo) return;

    const finePointer = matchMedia("(pointer: fine) and (hover: hover)");

    const gl =
      canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: false }) ??
      canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });

    if (!gl) {
      triggerWaveRef.current = null;
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, PORTRAIT_VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, PORTRAIT_FRAGMENT_SHADER);
    const program = vs && fs ? gl.createProgram() : null;
    if (!vs || !fs || !program) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "aPosition");
    const texture = gl.createTexture();
    let textureReady = false;

    const uniforms = {
      uTexture: gl.getUniformLocation(program, "uTexture"),
      uResolution: gl.getUniformLocation(program, "uResolution"),
      uUvScale: gl.getUniformLocation(program, "uUvScale"),
      uUvOffset: gl.getUniformLocation(program, "uUvOffset"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uWave: gl.getUniformLocation(program, "uWave"),
      uPointer: gl.getUniformLocation(program, "uPointer"),
      uVelocityVec: gl.getUniformLocation(program, "uVelocityVec"),
      uLensAlpha: gl.getUniformLocation(program, "uLensAlpha"),
      uVelocity: gl.getUniformLocation(program, "uVelocity"),
      uPrimary: gl.getUniformLocation(program, "uPrimary"),
      uSecondary: gl.getUniformLocation(program, "uSecondary"),
    };

    let primaryRgb: [number, number, number] = [0.576, 0.0, 0.043];
    let secondaryRgb: [number, number, number] = [0.0, 0.416, 0.388];

    function syncThemeColors() {
      const style = getComputedStyle(document.documentElement);
      primaryRgb = hexToRgbNormalized(style.getPropertyValue("--accent"), [0.576, 0.0, 0.043]);
      secondaryRgb = hexToRgbNormalized(style.getPropertyValue("--teal"), [0.0, 0.416, 0.388]);
    }

    let uvScale: [number, number] = [1, 1];

    function syncGeometry() {
      if (!canvas || !panel || !photo || !gl) return;
      const rect = panel.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      if (photo.naturalWidth && photo.naturalHeight) {
        const imgRatio = photo.naturalWidth / photo.naturalHeight;
        const boxRatio = rect.width / rect.height;
        uvScale = boxRatio > imgRatio ? [1, imgRatio / boxRatio] : [boxRatio / imgRatio, 1];
      }
    }

    function uploadTexture() {
      if (!gl || !photo || !photo.complete || !photo.naturalWidth || !texture) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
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
      if (!textureReady) return;
      waveStart = performance.now();
      waveProgress = -0.18;
      startLoop();
    }

    triggerWaveRef.current = startWave;

    function render(now: number) {
      frame = 0;
      if (disposed || !gl || !textureReady) return;

      const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016;
      lastFrame = now;

      if (waveProgress >= -0.2) {
        const linearT = Math.max(0, (now - waveStart) / 960);
        const eased = 1 - Math.pow(Math.max(0, 1 - Math.min(linearT, 1)), 1.65);
        waveProgress = linearT >= 1.06 ? -1 : -0.10 + eased * 1.28;
      }

      // Hold pointer lens long enough to witness elastic pixel reconstruction after cursor pauses
      if (targetLens > 0 && now - lastPointerTime > 360) {
        targetLens = 0;
      }

      const lerpFactor = 1 - Math.exp(-dt * 12);
      pointer.x += (pointer.tx - pointer.x) * lerpFactor;
      pointer.y += (pointer.ty - pointer.y) * lerpFactor;
      const decayRate = targetLens > lensAlpha ? 16 : 3.2;
      lensAlpha += (targetLens - lensAlpha) * (1 - Math.exp(-dt * decayRate));
      const velDecay = Math.exp(-dt * 6.5);
      velocity *= velDecay;
      velVec.x *= velDecay;
      velVec.y *= velDecay;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const waveActive = waveProgress >= -0.2 && waveProgress <= 1.25;
      if (waveActive || lensAlpha > 0.003) {
        gl.useProgram(program);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);

        gl.uniform1i(uniforms.uTexture, 0);
        gl.uniform2f(uniforms.uResolution, canvas!.width, canvas!.height);
        gl.uniform2f(uniforms.uUvScale, uvScale[0], uvScale[1]);
        gl.uniform2f(uniforms.uUvOffset, 0, 0);
        gl.uniform1f(uniforms.uTime, now * 0.001);
        gl.uniform1f(uniforms.uWave, waveProgress);
        gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
        gl.uniform2f(uniforms.uVelocityVec, velVec.x, velVec.y);
        gl.uniform1f(uniforms.uLensAlpha, lensAlpha);
        gl.uniform1f(uniforms.uVelocity, velocity);
        gl.uniform3fv(uniforms.uPrimary, primaryRgb);
        gl.uniform3fv(uniforms.uSecondary, secondaryRgb);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        frame = requestAnimationFrame(render);
      } else {
        lastFrame = 0;
      }
    }

    syncThemeColors();
    syncGeometry();

    let bootTimer = 0;
    if (photo.complete && photo.naturalWidth) {
      uploadTexture();
      bootTimer = window.setTimeout(startWave, 140);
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
        if (!finePointer.matches || !textureReady) return;
        if (event.pointerType !== "mouse") return;
        const rect = panel.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
        const dx = nx - pointer.tx;
        const dy = ny - pointer.ty;
        const speed = Math.hypot(dx, dy) * 20;
        velocity = Math.min(2.4, velocity * 0.55 + speed);
        velVec.x = Math.max(-1.4, Math.min(1.4, velVec.x * 0.55 + dx * 28));
        velVec.y = Math.max(-1.4, Math.min(1.4, velVec.y * 0.55 + dy * 28));
        pointer.tx = nx;
        pointer.ty = ny;
        targetLens = 1;
        lastPointerTime = performance.now();
        startLoop();
      },
      { signal, passive: true },
    );

    const clearLens = () => {
      targetLens = 0;
    };
    panel.addEventListener("pointerleave", clearLens, { signal });
    panel.addEventListener("pointercancel", clearLens, { signal });

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      waveProgress = -1;
      targetLens = 0;
      lensAlpha = 0;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) reset();
    }, { signal });

    const resizeObserver = new ResizeObserver(syncGeometry);
    resizeObserver.observe(panel);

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
      themeObserver.disconnect();
      cancelAnimationFrame(frame);
      gl.deleteTexture(texture);
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [enabled]);

  return <canvas ref={canvasRef} className="portrait-dissolve" aria-hidden="true" width={1} height={1} />;
}
