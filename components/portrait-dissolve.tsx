"use client";

import { useEffect, useRef } from "react";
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

const ENTRANCE_DURATION_MS = 1150;
const FADE_OUT_MS = 180;

export function PortraitEntrance({ onComplete }: { onComplete?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const optics = canvas?.parentElement;
    const panel = canvas?.closest<HTMLElement>(".portrait-pane");
    const photo = optics?.querySelector("img");
    if (!canvas || !optics || !panel || !photo) {
      onCompleteRef.current?.();
      return;
    }

    const fallbackToNative = () => {
      panel.setAttribute("data-unavailable", "");
      panel.setAttribute("data-entrance", "done");
      onCompleteRef.current?.();
    };

    const gl =
      canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true }) ??
      canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });

    if (!gl) {
      fallbackToNative();
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, PORTRAIT_VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, PORTRAIT_FRAGMENT_SHADER);
    const program = vs && fs ? gl.createProgram() : null;
    if (!vs || !fs || !program) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      fallbackToNative();
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      fallbackToNative();
      return;
    }

    const quadBuffer = gl.createBuffer();
    const texture = gl.createTexture();
    if (!texture || !quadBuffer) {
      gl.deleteTexture(texture);
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      fallbackToNative();
      return;
    }

    const uTexture = gl.getUniformLocation(program, "uTexture");
    const uProgress = gl.getUniformLocation(program, "uProgress");
    const uAccent = gl.getUniformLocation(program, "uAccent");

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
    gl.uniform1i(uTexture, 0);

    const style = getComputedStyle(document.documentElement);
    const accent = hexToRgbNormalized(style.getPropertyValue("--accent"), [1.0, 0.518, 0.455]);
    gl.uniform3fv(uAccent, accent);
    gl.clearColor(0, 0, 0, 0);

    let disposed = false;
    let textureReady = false;
    let inView = true;
    let elapsedMs = 0;
    let lastTick = 0;
    let finished = false;
    let frame = 0;
    let finishTimer = 0;

    function syncGeometry() {
      if (!canvas || !gl || !optics?.clientWidth) return;
      const width = optics.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, width < 400 ? 1.35 : 1.75);
      const size = Math.max(1, Math.round(width * dpr));
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = size;
        canvas.height = size;
      }
      gl.viewport(0, 0, size, size);
    }

    function drawFrame(progress: number) {
      if (disposed || !gl || !textureReady) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uProgress, progress);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function completeEntrance() {
      if (finished || disposed || !panel || !canvas) return;
      finished = true;
      drawFrame(1);
      panel.setAttribute("data-entrance", "done");
      canvas.setAttribute("data-fading", "");
      finishTimer = window.setTimeout(() => {
        if (!disposed) onCompleteRef.current?.();
      }, FADE_OUT_MS);
    }

    function tick(now: number) {
      frame = 0;
      if (disposed || finished || !textureReady) return;
      if (document.hidden || !inView) {
        lastTick = 0;
        return;
      }

      if (lastTick > 0) {
        elapsedMs += Math.min(50, Math.max(0, now - lastTick));
      }
      lastTick = now;

      const raw = Math.min(1, elapsedMs / ENTRANCE_DURATION_MS);
      const eased = 1 - Math.pow(1 - raw, 2.2);

      drawFrame(eased);

      if (raw >= 1) {
        completeEntrance();
      } else {
        frame = requestAnimationFrame(tick);
      }
    }

    function maybeStart() {
      if (disposed || finished || !textureReady || document.hidden || !inView) return;
      if (!frame) {
        lastTick = 0;
        frame = requestAnimationFrame(tick);
      }
    }

    function uploadAndStart() {
      if (disposed || !gl || !photo || !photo.complete || !photo.naturalWidth || !texture || !panel) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
      textureReady = true;
      panel.removeAttribute("data-unavailable");
      syncGeometry();
      drawFrame(0);
      panel.setAttribute("data-entrance", "active");
      maybeStart();
    }

    syncGeometry();

    const events = new AbortController();
    const { signal } = events;

    if (photo.complete) {
      if (photo.naturalWidth) uploadAndStart();
      else fallbackToNative();
    } else {
      photo.addEventListener("load", uploadAndStart, { signal, once: true });
      photo.addEventListener("error", fallbackToNative, { signal, once: true });
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) maybeStart();
      },
      { threshold: 0.05 },
    );
    observer.observe(panel);

    const resizeObserver = new ResizeObserver(() => {
      syncGeometry();
      if (textureReady && !finished) {
        const raw = Math.min(1, elapsedMs / ENTRANCE_DURATION_MS);
        drawFrame(1 - Math.pow(1 - raw, 2.2));
      }
    });
    resizeObserver.observe(optics);

    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) {
          lastTick = 0;
        } else if (inView && !finished) {
          maybeStart();
        }
      },
      { signal },
    );

    canvas.addEventListener("webglcontextlost", fallbackToNative, { signal, once: true });

    return () => {
      disposed = true;
      clearTimeout(finishTimer);
      cancelAnimationFrame(frame);
      events.abort();
      observer.disconnect();
      resizeObserver.disconnect();
      gl.deleteTexture(texture);
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="portrait-dissolve" aria-hidden="true" width={1} height={1} />
  );
}
