"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DataTexture, LinearFilter, MathUtils, NoToneMapping, RedFormat,
  PlaneGeometry, Texture, Vector2, Vector3, type Mesh, type Points,
} from "three";
import { shoulder, usePortraitState } from "./portrait-panel";
import { PortraitPixels } from "./portrait-dissolve";
import { PORTRAIT_FRAGMENT_SHADER } from "./shaders/portrait-reconstruct";
import { clothFragment, clothVertex, particleFragment, particleVertex, wireFragment } from "./shaders/portrait-relief";

function jacketDepth() {
  const size = 96;
  const pixels = new Uint8Array(size * size);
  const ridge = (offset: number, width: number) => Math.exp(-((offset / width) ** 2));
  for (let row = 0; row < size; row++) {
    const y = 1 - (row + 0.5) / size;
    for (let col = 0; col < size; col++) {
      const x = (col + 0.5) / size;
      // Elevations follow the two lapels in this photograph. Pin the collar,
      // crop and outer image boundaries so parallax cannot expose a missing side.
      const left = 0.38 + (y - 0.58) * 0.18;
      const right = 0.70 - (y - 0.58) * 0.22;
      const chest = 0.42 * ridge(x - 0.52, 0.42) * ridge(y - 0.81, 0.34);
      const folds = 0.55 * ridge(x - left, 0.06) + 0.48 * ridge(x - right, 0.055);
      const bounds = MathUtils.smoothstep(y, 0.56, 0.70) * (1 - MathUtils.smoothstep(y, 0.90, 0.995))
        * MathUtils.smoothstep(Math.min(x, 1 - x), 0.01, 0.08);
      const collar = Math.hypot((x - 0.53) / 0.17, (y - 0.50) / 0.24);
      const fabric = MathUtils.smoothstep(collar, 1.0, 1.15);
      pixels[row * size + col] = Math.round(255 * (chest + folds) * bounds * fabric);
    }
  }
  const map = new DataTexture(pixels, size, size, RedFormat);
  map.minFilter = map.magFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}

function jacketGrid() {
  const grid = new PlaneGeometry(2, 2, 36, 16);
  const uv = grid.getAttribute("uv");
  // Curve the topology across the shoulders and converge towards the button line.
  // Both projection and photographic lookup use these UVs, so the weave stays registered.
  for (let i = 0; i < uv.count; i++) {
    const x = uv.getX(i);
    const y = uv.getY(i);
    const across = Math.sin(Math.PI * x);
    const down = Math.sin(Math.PI * y);
    uv.setXY(i,
      x + (0.52 - x) * across * (1 - y) * 0.32,
      y + down * (0.14 * across - 0.08 * Math.cos(2 * Math.PI * x)),
    );
  }
  return grid;
}

function particleAnchors() {
  const result: number[] = [];
  // Deterministic fabric samples. Z stores the flight distance seed.
  for (let row = 0; row < 20; row++) {
    for (let col = 0; col < 44; col++) {
      const hash = Math.sin(col * 37.13 + row * 93.61) * 43758.5453;
      const seed = hash - Math.floor(hash);
      result.push((col + 0.25 + seed * 0.5) / 44, (row + 0.5) * 0.44 / 20, seed);
    }
  }
  return new Float32Array(result);
}

type SceneProps = {
  photo: HTMLImageElement;
  replay: typeof shoulder | null;
  wireframe: boolean;
  onReady: (ready: boolean) => void;
};

function Cloth({ photo, replay, wireframe, onReady }: SceneProps) {
  const panel = photo.closest<HTMLElement>(".portrait-pane")!;
  const { invalidate, gl } = useThree();
  const points = useMemo(() => particleAnchors(), []);
  const grid = useMemo(() => jacketGrid(), []);
  const uniforms = useMemo(() => {
    const color = new Texture(photo);
    color.generateMipmaps = false;
    color.minFilter = color.magFilter = LinearFilter;
    // Keep the encoded photo colors in the same space as the original pixel shader.
    color.premultiplyAlpha = true;
    color.needsUpdate = true;
    return {
      uTexture: { value: color }, uDepth: { value: jacketDepth() },
      uTilt: { value: new Vector2() }, uOrigin: { value: new Vector2() },
      uWave: { value: -1 }, uPrimary: { value: new Vector3() },
      uPointer: { value: new Vector2(0.5, 0.5) }, uVelocityVec: { value: new Vector2() },
      uVelocity: { value: 0 }, uLensAlpha: { value: 0 }, uPointSize: { value: 2 },
    };
  }, [photo]);
  const liveUniforms = useRef(uniforms);
  const motionRef = useRef({
    pointer: new Vector2(0.5, 0.5), tilt: new Vector2(),
    inside: false, visible: true, lastMove: 0, start: -1,
  });
  const wire = useRef(false);

  useEffect(() => {
    const motion = motionRef.current;
    function palette() {
      const hex = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
      const rgb = Number.parseInt(hex.slice(1), 16);
      uniforms.uPrimary.value.set((rgb >> 16 & 255) / 255, (rgb >> 8 & 255) / 255, (rgb & 255) / 255);
      invalidate();
    }
    function rest() {
      motion.inside = false;
      motion.tilt.set(0, 0);
      invalidate();
    }
    function suspend() {
      rest();
      motion.start = -1;
      motion.lastMove = 0;
      uniforms.uTilt.value.set(0, 0);
      uniforms.uLensAlpha.value = 0;
      panel.removeAttribute("data-reconstructing");
      panel.removeAttribute("data-relief-active");
    }
    const events = new AbortController();
    const { signal } = events;
    panel.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || !motion.visible) return;
      const rect = photo.getBoundingClientRect();
      const x = MathUtils.clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const y = MathUtils.clamp((event.clientY - rect.top) / rect.height, 0, 1);
      const velocity = uniforms.uVelocityVec.value;
      velocity.set(x - motion.pointer.x, y - motion.pointer.y).multiplyScalar(motion.inside ? 24 : 0).clampScalar(-1.4, 1.4);
      if (!motion.inside) uniforms.uPointer.value.set(x, y);
      motion.pointer.set(x, y);
      motion.tilt.set(x * 2 - 1, (1 - 2 * y) * 0.62);
      motion.inside = true;
      motion.lastMove = performance.now();
      invalidate();
    }, { signal, passive: true });
    panel.addEventListener("pointerleave", rest, { signal });
    panel.addEventListener("pointercancel", rest, { signal });
    window.addEventListener("blur", rest, { signal });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) suspend();
      else invalidate();
    }, { signal });
    const observer = new IntersectionObserver(([entry]) => {
      motion.visible = entry.isIntersecting;
      if (!motion.visible) suspend();
      else invalidate();
    });
    observer.observe(panel);
    const theme = new MutationObserver(palette);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    palette();
    panel.setAttribute("data-ready", "");
    panel.removeAttribute("data-unavailable");
    onReady(true);
    return () => {
      events.abort();
      observer.disconnect();
      theme.disconnect();
      onReady(false);
      panel.removeAttribute("data-ready");
      panel.removeAttribute("data-relief-active");
      panel.removeAttribute("data-reconstructing");
      grid.dispose();
      uniforms.uDepth.value.dispose();
      uniforms.uTexture.value.dispose();
    };
  }, [photo, panel, invalidate, onReady, uniforms, grid]);

  useEffect(() => {
    wire.current = wireframe;
    invalidate();
  }, [wireframe, invalidate]);

  useEffect(() => {
    const motion = motionRef.current;
    const start = () => {
      if (!motion.visible || document.hidden) return;
      const { x, y } = replay ?? shoulder;
      uniforms.uOrigin.value.set(MathUtils.clamp(x, 0, 1), MathUtils.clamp(y, 0.52, 1));
      motion.start = performance.now();
      panel.setAttribute("data-reconstructing", "");
      invalidate();
    };
    if (replay) start();
    else {
      const timer = window.setTimeout(start, 320);
      return () => window.clearTimeout(timer);
    }
  }, [replay, panel, uniforms, invalidate]);

  const particles = useRef<Points>(null);
  const surface = useRef<Mesh>(null);
  const reconstruction = useRef<Mesh>(null);
  useFrame(({ size }, delta) => {
    const motion = motionRef.current;
    const uniforms = liveUniforms.current;
    const now = performance.now();
    const dt = Math.min(delta, 0.05);
    const follow = 1 - Math.exp(-dt * 12);
    const tilt = uniforms.uTilt.value;
    tilt.lerp(motion.tilt, follow);
    const moving = tilt.distanceToSquared(motion.tilt) > 0.000003;
    if (!moving) tilt.copy(motion.tilt);

    const waveTime = (now - motion.start) / 1080;
    const waving = motion.start >= 0 && waveTime < 1;
    if (!waving && motion.start >= 0) {
      motion.start = -1;
      panel.removeAttribute("data-reconstructing");
    }
    uniforms.uWave.value = waving ? -0.18 + 1.36 * (waveTime + 0.25 * waveTime * (1 - waveTime)) : -1;
    uniforms.uVelocityVec.value.multiplyScalar(Math.exp(-dt * 6.5));
    uniforms.uVelocity.value = uniforms.uVelocityVec.value.length();
    const lens = motion.inside && now - motion.lastMove < 165 ? 0.64 : 0;
    uniforms.uLensAlpha.value = MathUtils.damp(uniforms.uLensAlpha.value, lens, lens ? 19 : 7, dt);
    uniforms.uPointer.value.lerp(motion.pointer, follow);
    uniforms.uPointSize.value = MathUtils.clamp(size.width * gl.getPixelRatio() / 150, 2, 6);
    const pixelEffect = waving || lens > 0 || uniforms.uLensAlpha.value > 0.003;
    const active = motion.visible && !document.hidden && (pixelEffect || wire.current || tilt.lengthSq() > 0);
    panel.toggleAttribute("data-relief-active", active);
    if (surface.current) surface.current.visible = active;
    if (particles.current) particles.current.visible = active && waving;
    if (reconstruction.current) reconstruction.current.visible = active && pixelEffect;
    if (active && (moving || pixelEffect)) invalidate();
  });

  // Constructor parameters keep the same uniform objects across the four passes.
  const shaders = useMemo(() => {
    const common = { uniforms, transparent: true, depthWrite: false, depthTest: false, toneMapped: false };
    return {
      cloth: { ...common, vertexShader: clothVertex, fragmentShader: clothFragment },
      wave: { ...common, vertexShader: clothVertex, fragmentShader: PORTRAIT_FRAGMENT_SHADER },
      wire: { ...common, vertexShader: clothVertex, fragmentShader: wireFragment, wireframe: true },
      particles: { ...common, vertexShader: particleVertex, fragmentShader: particleFragment },
    };
  }, [uniforms]);
  return <>
    <mesh ref={surface} geometry={grid} frustumCulled={false}>
      <shaderMaterial args={[shaders.cloth]} />
    </mesh>
    <mesh ref={reconstruction} geometry={grid} renderOrder={1} frustumCulled={false}>
      <shaderMaterial args={[shaders.wave]} />
    </mesh>
    {wireframe && <mesh geometry={grid} renderOrder={2} frustumCulled={false}>
      <shaderMaterial args={[shaders.wire]} />
    </mesh>}
    <points ref={particles} renderOrder={3} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} />
      </bufferGeometry>
      <shaderMaterial args={[shaders.particles]} />
    </points>
  </>;
}

export default function PortraitRelief({ photo }: { photo: HTMLImageElement }) {
  const { replay, wireframe, setReliefReady } = usePortraitState();
  const [lost, setLost] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const lostContext = () => setLost(true);
    element?.addEventListener("webglcontextlost", lostContext);
    return () => element?.removeEventListener("webglcontextlost", lostContext);
  }, []);
  if (lost) return <PortraitPixels />;
  return <Canvas
    ref={canvas}
    aria-hidden="true"
    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    frameloop="demand"
    dpr={[1, 1.5]}
    flat
    gl={{ alpha: true, antialias: false, powerPreference: "low-power", toneMapping: NoToneMapping }}
    onCreated={({ gl }) => {
      gl.setClearColor(0, 0);
      gl.debug.onShaderError = () => setLost(true);
    }}
  >
    <Cloth photo={photo} replay={replay} wireframe={wireframe} onReady={setReliefReady} />
  </Canvas>;
}
