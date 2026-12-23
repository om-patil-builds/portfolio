"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { createRoundedBoxGeometry, mountStudioEnvironment } from "@/lib/studio-environment";

export type DeviceStageMode = "desktop" | "mobile" | "video";

type Palette = {
  dark: boolean;
  chassis: string;
  stand: string;
  bezel: string;
  accent: string;
  teal: string;
};

function readPalette(): Palette {
  const dark = document.documentElement.dataset.theme === "dark";
  return dark
    ? {
        dark: true,
        chassis: "#3a3a40",
        stand: "#2d2d32",
        bezel: "#101013",
        accent: "#ffb4ab",
        teal: "#80d5cb",
      }
    : {
        dark: false,
        chassis: "#dedae2",
        stand: "#c9c4ce",
        bezel: "#18181c",
        accent: "#93000b",
        teal: "#006a63",
      };
}

function readPaletteFallback(): Palette {
  return {
    dark: false,
    chassis: "#dedae2",
    stand: "#c9c4ce",
    bezel: "#18181c",
    accent: "#93000b",
    teal: "#006a63",
  };
}

function createSoftShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, "rgba(18, 16, 22, 0.36)");
    grad.addColorStop(0.55, "rgba(18, 16, 22, 0.14)");
    grad.addColorStop(1, "rgba(18, 16, 22, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function DeviceRigScene({
  desktopSrc,
  desktopAspect,
  mobileSrc,
  mobileAspect,
  videoElement,
  videoReady,
  mode,
  palette,
  pointerOffset,
  resetNonce,
  activeInView,
  onReady,
  onDragChange,
  onOrbitedChange,
}: {
  desktopSrc: string;
  desktopAspect: number;
  mobileSrc?: string;
  mobileAspect?: number;
  videoElement: HTMLVideoElement | null;
  videoReady: boolean;
  mode: DeviceStageMode;
  palette: Palette;
  pointerOffset: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>;
  resetNonce: number;
  activeInView: boolean;
  onReady?: () => void;
  onDragChange: (dragging: boolean) => void;
  onOrbitedChange: (orbited: boolean) => void;
}) {
  const { invalidate, gl, scene } = useThree();

  useEffect(() => {
    const dispose = mountStudioEnvironment(gl, scene, {
      accent: palette.accent,
      teal: palette.teal,
      dark: palette.dark,
    });
    invalidate();
    return dispose;
  }, [gl, scene, palette.accent, palette.teal, palette.dark, invalidate]);

  const rootRef = useRef<THREE.Group>(null);
  const monitorGroupRef = useRef<THREE.Group>(null);
  const phoneGroupRef = useRef<THREE.Group>(null);
  const desktopMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const mobileMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const shadowTex = useMemo(() => createSoftShadowTexture(), []);
  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  const drag = useRef({
    active: false,
    orbited: false,
    lastX: 0,
    lastY: 0,
    rotX: 0.05,
    rotY: -0.14,
    velX: 0,
    velY: 0,
    settleUntil: 0,
  });

  // Notify parent that canvas initialized cleanly
  useEffect(() => {
    onReady?.();
    invalidate();
  }, [onReady, invalidate]);

  // Reset camera rig orientation
  useEffect(() => {
    if (resetNonce === 0) return;
    drag.current.rotX = 0.05;
    drag.current.rotY = mode === "mobile" ? 0.06 : -0.14;
    drag.current.velX = 0;
    drag.current.velY = 0;
    drag.current.orbited = false;
    drag.current.settleUntil = performance.now() + 700;
    onOrbitedChange(false);
    invalidate();
  }, [resetNonce, mode, onOrbitedChange, invalidate]);

  // Bump damp settle window when mode or palette changes
  useEffect(() => {
    drag.current.settleUntil = performance.now() + 750;
    invalidate();
  }, [mode, palette, invalidate]);

  // Load crisp desktop image texture
  const desktopTexRef = useRef<THREE.Texture | null>(null);
  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(desktopSrc, tex => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      desktopTexRef.current?.dispose();
      desktopTexRef.current = tex;
      if (desktopMatRef.current && (mode !== "video" || !videoReady)) {
        desktopMatRef.current.map = tex;
        desktopMatRef.current.needsUpdate = true;
      }
      invalidate();
    });
    return () => {
      active = false;
      desktopTexRef.current?.dispose();
      desktopTexRef.current = null;
    };
  }, [desktopSrc, gl, invalidate, mode, videoReady]);

  // Load crisp mobile image texture (when supplied)
  const mobileTexRef = useRef<THREE.Texture | null>(null);
  useEffect(() => {
    if (!mobileSrc) return;
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(mobileSrc, tex => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      mobileTexRef.current?.dispose();
      mobileTexRef.current = tex;
      if (mobileMatRef.current) {
        mobileMatRef.current.map = tex;
        mobileMatRef.current.needsUpdate = true;
      }
      invalidate();
    });
    return () => {
      active = false;
      mobileTexRef.current?.dispose();
      mobileTexRef.current = null;
    };
  }, [mobileSrc, gl, invalidate]);

  // Bind VideoTexture when video mode is active and ready
  const videoTexRef = useRef<THREE.VideoTexture | null>(null);
  useEffect(() => {
    if (mode !== "video" || !videoElement || !videoReady) {
      if (desktopMatRef.current && desktopTexRef.current) {
        desktopMatRef.current.map = desktopTexRef.current;
        desktopMatRef.current.needsUpdate = true;
        invalidate();
      }
      return;
    }

    const vTex = new THREE.VideoTexture(videoElement);
    vTex.colorSpace = THREE.SRGBColorSpace;
    vTex.minFilter = THREE.LinearFilter;
    vTex.magFilter = THREE.LinearFilter;
    videoTexRef.current?.dispose();
    videoTexRef.current = vTex;

    if (desktopMatRef.current) {
      desktopMatRef.current.map = vTex;
      desktopMatRef.current.needsUpdate = true;
      invalidate();
    }

    return () => {
      vTex.dispose();
      videoTexRef.current = null;
    };
  }, [mode, videoElement, videoReady, invalidate]);

  const clampedDesktopAspect = Math.max(1.2, Math.min(2.1, desktopAspect || 1.6));
  const screenW = 2.52;
  const screenH = screenW / clampedDesktopAspect;
  const bezelPad = 0.085;
  const monitorW = screenW + bezelPad * 2;
  const monitorH = screenH + bezelPad * 2;

  const clampedMobileAspect = Math.max(0.4, Math.min(0.6, mobileAspect || 0.46));
  const phoneScreenH = 1.24;
  const phoneScreenW = phoneScreenH * clampedMobileAspect;
  const phonePad = 0.055;
  const phoneW = phoneScreenW + phonePad * 2;
  const phoneH = phoneScreenH + phonePad * 2;

  const monitorGeo = useMemo(
    () => createRoundedBoxGeometry(monitorW, monitorH, 0.075, 0.032, 3),
    [monitorW, monitorH],
  );
  const standBaseGeo = useMemo(
    () => createRoundedBoxGeometry(0.88, 0.028, 0.48, 0.012, 2),
    [],
  );
  const phoneGeo = useMemo(
    () => createRoundedBoxGeometry(phoneW, phoneH, 0.052, 0.042, 3),
    [phoneW, phoneH],
  );

  useEffect(() => () => monitorGeo.dispose(), [monitorGeo]);
  useEffect(() => () => standBaseGeo.dispose(), [standBaseGeo]);
  useEffect(() => () => phoneGeo.dispose(), [phoneGeo]);

  useFrame((_, delta) => {
    if (!activeInView) return;
    const dt = Math.min(delta, 0.05);
    const d = drag.current;
    const now = performance.now();

    if (!d.active) {
      d.rotY = THREE.MathUtils.clamp(d.rotY + d.velY, -0.58, 0.58);
      d.rotX = THREE.MathUtils.clamp(d.rotX + d.velX, -0.26, 0.28);
      d.velX *= Math.exp(-dt * 6);
      d.velY *= Math.exp(-dt * 6);
    }

    const pointer = pointerOffset.current;
    const hoverYaw = pointer.hovered ? pointer.x * 0.11 : 0;
    const hoverPitch = pointer.hovered ? pointer.y * 0.06 : 0;

    if (rootRef.current) {
      const baseYaw = d.orbited ? d.rotY : mode === "mobile" ? 0.06 : mode === "video" ? 0.0 : -0.14;
      const basePitch = d.orbited ? d.rotX : 0.05;
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, baseYaw + hoverYaw, 7.5, dt);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, basePitch + hoverPitch, 7.5, dt);
    }

    if (monitorGroupRef.current) {
      const targetX = mode === "mobile" ? -0.45 : mobileSrc && mode === "desktop" ? -0.18 : 0;
      const targetY = mode === "mobile" ? 0.16 : 0.1;
      const targetZ = mode === "mobile" ? -0.62 : 0;
      const targetScale = mode === "mobile" ? 0.86 : 1;
      monitorGroupRef.current.position.x = THREE.MathUtils.damp(monitorGroupRef.current.position.x, targetX, 7, dt);
      monitorGroupRef.current.position.y = THREE.MathUtils.damp(monitorGroupRef.current.position.y, targetY, 7, dt);
      monitorGroupRef.current.position.z = THREE.MathUtils.damp(monitorGroupRef.current.position.z, targetZ, 7, dt);
      const s = THREE.MathUtils.damp(monitorGroupRef.current.scale.x, targetScale, 7, dt);
      monitorGroupRef.current.scale.setScalar(s);
    }

    if (phoneGroupRef.current) {
      const targetX = mode === "mobile" ? 0.02 : 1.1;
      const targetY = mode === "mobile" ? 0.04 : -0.26;
      const targetZ = mode === "mobile" ? 0.92 : 0.44;
      const targetRotY = mode === "mobile" ? -0.06 : -0.2;
      const targetScale = mode === "mobile" ? 1.18 : 0.92;
      phoneGroupRef.current.position.x = THREE.MathUtils.damp(phoneGroupRef.current.position.x, targetX, 7.5, dt);
      phoneGroupRef.current.position.y = THREE.MathUtils.damp(phoneGroupRef.current.position.y, targetY, 7.5, dt);
      phoneGroupRef.current.position.z = THREE.MathUtils.damp(phoneGroupRef.current.position.z, targetZ, 7.5, dt);
      phoneGroupRef.current.rotation.y = THREE.MathUtils.damp(phoneGroupRef.current.rotation.y, targetRotY, 7.5, dt);
      const ps = THREE.MathUtils.damp(phoneGroupRef.current.scale.x, targetScale, 7.5, dt);
      phoneGroupRef.current.scale.setScalar(ps);
    }

    // Continue demand invalidation while dragging, settling, hovering, or playing video
    if (d.active || Math.abs(d.velX) > 0.0002 || Math.abs(d.velY) > 0.0002 || pointer.hovered || now < d.settleUntil || (mode === "video" && videoReady)) {
      invalidate();
    }
  });

  function onPointerDown(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    const el = e.target as HTMLElement | null;
    el?.setPointerCapture?.(e.pointerId);
    drag.current.active = true;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
    drag.current.velX = 0;
    drag.current.velY = 0;
    onDragChange(true);
    invalidate();
  }

  function onPointerMove(e: ThreeEvent<PointerEvent>) {
    if (!drag.current.active) return;
    e.stopPropagation();
    const dx = e.clientX - drag.current.lastX;
    const dy = e.clientY - drag.current.lastY;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
    drag.current.rotY = THREE.MathUtils.clamp(drag.current.rotY + dx * 0.009, -0.58, 0.58);
    drag.current.rotX = THREE.MathUtils.clamp(drag.current.rotX + dy * 0.007, -0.26, 0.28);
    drag.current.velY = dx * 0.0022;
    drag.current.velX = dy * 0.0018;
    if (!drag.current.orbited) {
      drag.current.orbited = true;
      onOrbitedChange(true);
    }
    invalidate();
  }

  function onPointerUp(e: ThreeEvent<PointerEvent>) {
    if (!drag.current.active) return;
    const el = e.target as HTMLElement | null;
    el?.releasePointerCapture?.(e.pointerId);
    drag.current.active = false;
    drag.current.settleUntil = performance.now() + 650;
    onDragChange(false);
    invalidate();
  }

  return (
    <group
      ref={rootRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Studio Display Rig */}
      <group ref={monitorGroupRef} position={[mobileSrc ? -0.18 : 0, 0.1, 0]}>
        {/* Aluminum Chassis */}
        <mesh geometry={monitorGeo}>
          <meshStandardMaterial color={palette.chassis} metalness={0.86} roughness={0.24} />
        </mesh>

        {/* Recessed Dark Glass Frame */}
        <mesh position={[0, 0, 0.0385]}>
          <planeGeometry args={[screenW + 0.04, screenH + 0.04]} />
          <meshStandardMaterial color={palette.bezel} roughness={0.35} metalness={0.2} />
        </mesh>

        {/* Live Project Screen */}
        <mesh position={[0, 0, 0.041]}>
          <planeGeometry args={[screenW, screenH]} />
          <meshBasicMaterial ref={desktopMatRef} toneMapped={false} />
        </mesh>

        {/* Anti-Glare Glass Specular Coat */}
        <mesh position={[0, 0, 0.044]}>
          <planeGeometry args={[screenW, screenH]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={palette.dark ? 0.06 : 0.075}
            roughness={0.08}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.06}
            envMapIntensity={palette.dark ? 1.5 : 1.9}
          />
        </mesh>

        {/* Micro Status LED */}
        <mesh position={[screenW * 0.5 - 0.05, -monitorH * 0.5 + 0.025, 0.04]}>
          <circleGeometry args={[0.012, 16]} />
          <meshBasicMaterial color={mode === "video" ? palette.teal : palette.accent} />
        </mesh>

        {/* Sculpted Stand Neck & Base */}
        <mesh position={[0, -monitorH * 0.5 - 0.17, -0.04]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.24, 0.36, 0.032]} />
          <meshStandardMaterial color={palette.stand} metalness={0.88} roughness={0.26} />
        </mesh>
        <mesh geometry={standBaseGeo} position={[0, -monitorH * 0.5 - 0.34, 0.02]}>
          <meshStandardMaterial color={palette.chassis} metalness={0.86} roughness={0.24} />
        </mesh>

        {/* Soft Studio Contact Shadow */}
        <mesh position={[0, -monitorH * 0.5 - 0.355, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.7, 1.35]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={palette.dark ? 0.72 : 0.52} />
        </mesh>
      </group>

      {/* Companion Smartphone Rig */}
      {mobileSrc && (
        <group ref={phoneGroupRef} position={[1.1, -0.26, 0.44]} rotation={[0, -0.2, 0]} scale={0.92}>
          <mesh geometry={phoneGeo}>
            <meshStandardMaterial color={palette.chassis} metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.027]}>
            <planeGeometry args={[phoneScreenW + 0.025, phoneScreenH + 0.025]} />
            <meshStandardMaterial color={palette.bezel} roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.029]}>
            <planeGeometry args={[phoneScreenW, phoneScreenH]} />
            <meshBasicMaterial ref={mobileMatRef} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[phoneScreenW, phoneScreenH]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={palette.dark ? 0.055 : 0.07}
              roughness={0.08}
              clearcoat={1}
              envMapIntensity={palette.dark ? 1.5 : 1.9}
            />
          </mesh>
          {/* Speaker / Camera Pill */}
          <mesh position={[0, phoneScreenH * 0.5 - 0.035, 0.033]}>
            <boxGeometry args={[0.14, 0.02, 0.004]} />
            <meshBasicMaterial color="#0b0b0d" />
          </mesh>
          <mesh position={[0, -phoneH * 0.5 - 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.92, 0.62]} />
            <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={palette.dark ? 0.72 : 0.52} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function ProjectDevice3D({
  desktopSrc,
  desktopAspect,
  mobileSrc,
  mobileAspect,
  videoElement,
  videoReady,
  mode,
  resetNonce,
  activeInView,
  onReady,
  onDragChange,
  onOrbitedChange,
}: {
  desktopSrc: string;
  desktopAspect: number;
  mobileSrc?: string;
  mobileAspect?: number;
  videoElement: HTMLVideoElement | null;
  videoReady: boolean;
  mode: DeviceStageMode;
  resetNonce: number;
  activeInView: boolean;
  onReady?: () => void;
  onDragChange: (dragging: boolean) => void;
  onOrbitedChange: (orbited: boolean) => void;
}) {
  const [palette, setPalette] = useState<Palette>(() =>
    typeof document !== "undefined" ? readPalette() : readPaletteFallback(),
  );
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const pointerOffset = useRef({ x: 0, y: 0, hovered: false });

  useEffect(() => {
    if (!activeInView) return;
    const sync = () => {
      const next = readPalette();
      setPalette(current => current.dark === next.dark ? current : next);
    };
    const themeObserver = new MutationObserver(sync);
    const frame = requestAnimationFrame(sync);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
    };
  }, [activeInView]);

  const animating = hovered || dragging || (mode === "video" && videoReady);

  return (
    <div
      className="stage-3d-canvas"
      onPointerEnter={() => {
        pointerOffset.current.hovered = true;
        setHovered(true);
      }}
      onPointerMove={event => {
        if (event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointerOffset.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointerOffset.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        pointerOffset.current.hovered = true;
      }}
      onPointerLeave={() => {
        pointerOffset.current.hovered = false;
        pointerOffset.current.x = 0;
        pointerOffset.current.y = 0;
        setHovered(false);
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={activeInView ? (animating ? "always" : "demand") : "never"}
        camera={{ position: [0, 0.06, 4.1], fov: 36 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: palette.dark ? 1.12 : 1.04,
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <ambientLight intensity={palette.dark ? 0.7 : 0.95} />
        <directionalLight position={[4, 5, 4]} intensity={palette.dark ? 2.0 : 1.75} color="#ffffff" />
        <pointLight position={[-3.5, 1, 3]} intensity={1.1} color={palette.accent} />
        <pointLight position={[3.5, -1, 2.5]} intensity={1.1} color={palette.teal} />

        <DeviceRigScene
          desktopSrc={desktopSrc}
          desktopAspect={desktopAspect}
          mobileSrc={mobileSrc}
          mobileAspect={mobileAspect}
          videoElement={videoElement}
          videoReady={videoReady}
          mode={mode}
          palette={palette}
          pointerOffset={pointerOffset}
          resetNonce={resetNonce}
          activeInView={activeInView}
          onReady={onReady}
          onDragChange={state => {
            setDragging(state);
            onDragChange(state);
          }}
          onOrbitedChange={onOrbitedChange}
        />
      </Canvas>
    </div>
  );
}
