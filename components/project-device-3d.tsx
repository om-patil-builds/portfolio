"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { createRoundedBoxGeometry, mountStudioEnvironment } from "@/lib/studio-environment";

export type DeviceStageMode = "both" | "desktop" | "mobile" | "video";

type Palette = {
  dark: boolean;
  chassis: string;
  bezel: string;
  accent: string;
  teal: string;
};

const DARK_PALETTE: Palette = {
  dark: true,
  chassis: "#777b82",
  bezel: "#101013",
  accent: "#ff8474",
  teal: "#75d3a8",
};

function createSoftShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, "rgba(18, 16, 22, 0.65)");
    grad.addColorStop(0.55, "rgba(18, 16, 22, 0.28)");
    grad.addColorStop(1, "rgba(18, 16, 22, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function DeviceRigScene({
  flat,
  compact = false,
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
  onError,
  onDragChange,
  onOrbitedChange,
}: {
  flat: boolean;
  compact?: boolean;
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
  onError?: () => void;
  onDragChange: (dragging: boolean) => void;
  onOrbitedChange: (orbited: boolean) => void;
}) {
  const { invalidate, gl, scene } = useThree();
  // React provides the opening pose. The render loop owns every subsequent change.
  const [initialMode] = useState(mode);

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
    pointerId: -1,
    orbited: false,
    lastX: 0,
    lastY: 0,
    rotX: 0.02,
    rotY: 0.065,
    velX: 0,
    velY: 0,
    settleUntil: 0,
  });

  // Wait for both textures. Swapping modes must not reload either one.
  const loaded = useRef({ desktop: false, mobile: !mobileSrc });
  // Reset camera rig orientation
  const lastReset = useRef(resetNonce);
  useEffect(() => {
    if (resetNonce === lastReset.current) return;
    lastReset.current = resetNonce;
    drag.current.rotX = 0.02;
    drag.current.rotY = mode === "both" ? 0.065 : 0;
    drag.current.velX = 0;
    drag.current.velY = 0;
    drag.current.orbited = false;
    drag.current.settleUntil = performance.now() + 700;
    onOrbitedChange(false);
    invalidate();
  }, [resetNonce, mode, onOrbitedChange, invalidate]);

  useEffect(() => {
    function cancel(event: Event) {
      const d = drag.current;
      if (!d.active || (event instanceof PointerEvent && event.pointerId !== d.pointerId)) return;
      d.active = false;
      d.velX = d.velY = 0;
      pointerOffset.current.hovered = false;
      onDragChange(false);
      invalidate();
    }
    const events = new AbortController();
    const options = { capture: true, signal: events.signal };
    // A previously focused button blurs when a drag begins. Only cancel on window blur.
    window.addEventListener("blur", cancel, { signal: events.signal });
    window.addEventListener("pointercancel", cancel, options);
    window.addEventListener("lostpointercapture", cancel, options);
    return () => events.abort();
  }, [invalidate, onDragChange, pointerOffset]);

  // Bump damp settle window when mode or palette changes
  useEffect(() => {
    drag.current.settleUntil = performance.now() + 750;
    invalidate();
  }, [mode, palette, invalidate]);

  // Load crisp desktop image texture
  const videoTexRef = useRef<THREE.VideoTexture | null>(null);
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
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;
      desktopTexRef.current?.dispose();
      desktopTexRef.current = tex;
      loaded.current.desktop = true;

      if (desktopMatRef.current && !videoTexRef.current) {
        desktopMatRef.current.map = tex;
        desktopMatRef.current.needsUpdate = true;
      }
      invalidate();
    }, undefined, () => {
      if (active) onError?.();
    });
    return () => {
      active = false;
      desktopTexRef.current?.dispose();
      desktopTexRef.current = null;
    };
  }, [desktopSrc, gl, invalidate, onReady, onError]);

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
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;
      mobileTexRef.current?.dispose();
      mobileTexRef.current = tex;
      loaded.current.mobile = true;

      if (mobileMatRef.current) {
        mobileMatRef.current.map = tex;
        mobileMatRef.current.needsUpdate = true;
      }
      invalidate();
    }, undefined, () => {
      if (!active) return;
      loaded.current.mobile = true;
      invalidate();
    });
    return () => {
      active = false;
      mobileTexRef.current?.dispose();
      mobileTexRef.current = null;
    };
  }, [mobileSrc, gl, invalidate, onReady]);

  // Bind VideoTexture when video mode is active and ready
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
  const bezelPad = flat ? 0.036 : 0.058;
  const monitorW = screenW + bezelPad * 2;
  const chromeH = flat ? 0.104 : 0;
  const monitorH = screenH + bezelPad * 2 + chromeH;

  const clampedMobileAspect = Math.max(0.4, Math.min(0.6, mobileAspect || 0.46));
  const phoneScreenH = 1.24;
  const phoneScreenW = phoneScreenH * clampedMobileAspect;
  const phonePad = 0.032;
  const phoneW = phoneScreenW + phonePad * 2;
  const phoneH = phoneScreenH + phonePad * 2;

  const monitorGeo = useMemo(
    () => createRoundedBoxGeometry(monitorW, monitorH, 0.075, 0.055, 4),
    [monitorW, monitorH],
  );
  const keyboardGeo = useMemo(() => createRoundedBoxGeometry(2.99, 0.064, 0.12, 0.03, 3), []);
  const phoneGeo = useMemo(
    () => createRoundedBoxGeometry(phoneW, phoneH, 0.052, 0.072, 4),
    [phoneW, phoneH],
  );

  useEffect(() => () => monitorGeo.dispose(), [monitorGeo]);
  useEffect(() => () => keyboardGeo.dispose(), [keyboardGeo]);
  useEffect(() => () => phoneGeo.dispose(), [phoneGeo]);

  const revealed = useRef(false);
  const paintFrames = useRef(0);
  useEffect(() => {
    if (activeInView) invalidate();
  }, [activeInView, invalidate]);
  useFrame((_, delta) => {
    if (!activeInView) return;
    if (!revealed.current && loaded.current.desktop && loaded.current.mobile) {
      if (paintFrames.current < 2) {
        paintFrames.current += 1;
        invalidate();
      } else {
        revealed.current = true;
        requestAnimationFrame(() => onReady?.());
      }
    }
    const dt = Math.min(delta, 0.1);
    const d = drag.current;
    const now = performance.now();

    if (!d.active) {
      d.rotY = THREE.MathUtils.clamp(d.rotY + d.velY * dt * 60, -0.38, 0.38);
      d.rotX = THREE.MathUtils.clamp(d.rotX + d.velX * dt * 60, -0.16, 0.16);
      d.velX *= Math.exp(-dt * 6);
      d.velY *= Math.exp(-dt * 6);
    }

    const pointer = pointerOffset.current;
    // Once grabbed, the user owns the pose until Reset.
    const hover = pointer.hovered && !d.active && !d.orbited ? (flat ? 0.5 : 1) : 0;
    const hoverYaw = hover * pointer.x * 0.052;
    const hoverPitch = hover * pointer.y * 0.035;

    let settling = false;
    if (rootRef.current) {
      const held = d.active || d.orbited;
      const restingYaw = flat && mode === "desktop" ? (mobileSrc ? -0.105 : 0.105) : 0;
      const baseYaw = held ? d.rotY : mode === "both" ? 0.085 : restingYaw;
      const basePitch = held ? d.rotX : flat ? -0.035 : 0.02;
      settling =
        Math.abs(rootRef.current.rotation.y - baseYaw - hoverYaw) > 0.0003 ||
        Math.abs(rootRef.current.rotation.x - basePitch - hoverPitch) > 0.0003;
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        baseYaw + hoverYaw,
        7.5,
        dt,
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        basePitch + hoverPitch,
        7.5,
        dt,
      );
      // Make room for the near corner as perspective brings it forward.
      const { x, y } = rootRef.current.rotation;
      const edgeInset = flat && mode === "both" ? 0.065 : 0;
      const scale =
        1 -
        edgeInset -
        Math.max(0, Math.abs(y) - 0.11) * 0.38 -
        Math.max(0, Math.abs(x) - 0.05) * 0.28;
      settling ||= Math.abs(rootRef.current.scale.x - scale) > 0.001;
      rootRef.current.scale.setScalar(THREE.MathUtils.damp(rootRef.current.scale.x, scale, 9, dt));
    }

    if (monitorGroupRef.current) {
      const bothX = compact ? -0.38 : -0.34;
      const targetX = mode === "both" ? bothX : 0;
      const targetY = flat ? -chromeH / 2 : 0.095;
      const targetZ = 0;
      const targetScale =
        mode === "mobile"
          ? 0.001
          : compact && mode === "desktop"
            ? 1.1
            : flat && mode === "desktop"
              ? 1.04
              : 1;
      settling ||= Math.abs(monitorGroupRef.current.scale.x - targetScale) > 0.001;
      monitorGroupRef.current.position.x = THREE.MathUtils.damp(
        monitorGroupRef.current.position.x,
        targetX,
        7,
        dt,
      );
      monitorGroupRef.current.position.y = THREE.MathUtils.damp(
        monitorGroupRef.current.position.y,
        targetY,
        7,
        dt,
      );
      monitorGroupRef.current.position.z = THREE.MathUtils.damp(
        monitorGroupRef.current.position.z,
        targetZ,
        7,
        dt,
      );
      const s = THREE.MathUtils.damp(monitorGroupRef.current.scale.x, targetScale, 7, dt);
      monitorGroupRef.current.scale.setScalar(s);
      monitorGroupRef.current.visible = mode !== "mobile" || s > 0.015;
    }

    if (phoneGroupRef.current) {
      const bothX = compact ? 1.38 : 1.55;
      const targetX = mode === "mobile" ? 0 : bothX;
      const targetY = mode === "mobile" ? 0.04 : -0.14;
      const targetZ = 0.16;
      const targetRotY = mode === "mobile" ? 0 : -0.16;
      const targetScale =
        mode === "mobile" ? (compact ? 1.48 : 1.34) : mode === "both" ? (compact ? 1.04 : 1) : 0.001;
      settling ||= Math.abs(phoneGroupRef.current.scale.x - targetScale) > 0.001;
      phoneGroupRef.current.position.x = THREE.MathUtils.damp(
        phoneGroupRef.current.position.x,
        targetX,
        7.5,
        dt,
      );
      phoneGroupRef.current.position.y = THREE.MathUtils.damp(
        phoneGroupRef.current.position.y,
        targetY,
        7.5,
        dt,
      );
      phoneGroupRef.current.position.z = THREE.MathUtils.damp(
        phoneGroupRef.current.position.z,
        targetZ,
        7.5,
        dt,
      );
      phoneGroupRef.current.rotation.y = THREE.MathUtils.damp(
        phoneGroupRef.current.rotation.y,
        targetRotY,
        7.5,
        dt,
      );
      const ps = THREE.MathUtils.damp(phoneGroupRef.current.scale.x, targetScale, 7.5, dt);
      phoneGroupRef.current.scale.setScalar(ps);
      phoneGroupRef.current.visible = mode !== "desktop" || ps > 0.015;
    }

    // A stationary pointer should let the canvas sleep.
    if (
      Math.abs(d.velX) > 0.0002 ||
      Math.abs(d.velY) > 0.0002 ||
      settling ||
      now < d.settleUntil ||
      (mode === "video" && videoReady && !videoElement?.paused)
    ) {
      invalidate();
    }
  });

  function onPointerDown(e: ThreeEvent<PointerEvent>) {
    if (e.button !== 0 || drag.current.active) return;
    e.stopPropagation();
    const el = e.target as HTMLElement | null;
    el?.setPointerCapture?.(e.pointerId);
    if (rootRef.current) {
      drag.current.rotX = rootRef.current.rotation.x;
      drag.current.rotY = rootRef.current.rotation.y;
    }
    drag.current.active = true;
    drag.current.pointerId = e.pointerId;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
    drag.current.velX = 0;
    drag.current.velY = 0;
    onDragChange(true);
    invalidate();
  }

  function onPointerMove(e: ThreeEvent<PointerEvent>) {
    if (!drag.current.active || e.pointerId !== drag.current.pointerId) return;
    e.stopPropagation();
    const dx = e.clientX - drag.current.lastX;
    const dy = e.clientY - drag.current.lastY;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
    drag.current.rotY = THREE.MathUtils.clamp(drag.current.rotY + dx * 0.004, -0.38, 0.38);
    drag.current.rotX = THREE.MathUtils.clamp(drag.current.rotX + dy * 0.003, -0.16, 0.16);
    drag.current.velY = dx * 0.0008;
    drag.current.velX = dy * 0.0006;
    if (!drag.current.orbited) {
      drag.current.orbited = true;
      onOrbitedChange(true);
    }
    invalidate();
  }

  function onPointerUp(e: ThreeEvent<PointerEvent>) {
    if (!drag.current.active || e.pointerId !== drag.current.pointerId) return;
    drag.current.active = false;
    const el = e.target as HTMLElement | null;
    el?.releasePointerCapture?.(e.pointerId);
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
      <group
        ref={monitorGroupRef}
        position={[initialMode === "both" ? -0.34 : 0, flat ? -chromeH / 2 : 0.095, 0]}
        scale={initialMode === "mobile" ? 0.001 : flat && initialMode === "desktop" ? 1.04 : 1}
      >
        {/* Aluminum Chassis */}
        <mesh geometry={monitorGeo} position={[0, chromeH / 2, 0]}>
          <meshStandardMaterial color={palette.chassis} metalness={0.86} roughness={0.24} />
        </mesh>
        {flat && (
          <group position={[0, screenH / 2 + chromeH / 2, 0.039]}>
            <mesh>
              <planeGeometry args={[screenW, chromeH]} />
              <meshBasicMaterial color="#25292e" toneMapped={false} />
            </mesh>
            {[0, 1, 2].map(i => (
              <mesh key={i} position={[-screenW / 2 + 0.065 + i * 0.05, 0, 0.003]}>
                <circleGeometry args={[0.015, 12]} />
                <meshBasicMaterial color="#a6aaaf" toneMapped={false} />
              </mesh>
            ))}
          </group>
        )}

        {/* Recessed Dark Glass Frame */}
        <mesh position={[0, 0, 0.0385]}>
          <planeGeometry args={[screenW + (flat ? 0 : 0.08), screenH + (flat ? 0 : 0.08)]} />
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
            opacity={0.004}
            roughness={0.08}
            metalness={0.05}
            clearcoat={0.6}
            clearcoatRoughness={0.08}
            envMapIntensity={0.35}
          />
        </mesh>

        {!flat && (
          <>
            <mesh position={[0, monitorH / 2 - 0.029, 0.04]}>
              <circleGeometry args={[0.01, 16]} />
              <meshBasicMaterial color="#08090a" />
            </mesh>
            <mesh geometry={keyboardGeo} position={[0, -monitorH / 2 - 0.022, 0.035]}>
              <meshStandardMaterial
                color="#939ba4"
                envMapIntensity={0.48}
                metalness={0.83}
                roughness={0.32}
              />
            </mesh>
            <mesh position={[0, -monitorH / 2 - 0.032, 0.096]}>
              <planeGeometry args={[2.92, 0.018]} />
              <meshBasicMaterial color="#3f444a" transparent opacity={0.55} />
            </mesh>
            <mesh position={[0, -monitorH / 2, 0.096]}>
              <planeGeometry args={[0.36, 0.018]} />
              <meshStandardMaterial color="#424548" metalness={0.7} roughness={0.36} />
            </mesh>
          </>
        )}
        <mesh position={[0, -monitorH / 2 - 0.054, -0.06]}>
          <planeGeometry args={[3.95, flat ? 0.46 : 0.32]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            depthWrite={false}
            opacity={flat ? 0.6 : 1}
          />
        </mesh>
      </group>

      {/* Companion Smartphone Rig */}
      {mobileSrc && (
        <group
          ref={phoneGroupRef}
          position={[1.55, -0.14, 0.16]}
          rotation={[0, -0.16, 0]}
          scale={initialMode === "both" ? 1 : 0.001}
        >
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
              opacity={0.006}
              roughness={0.08}
              clearcoat={0.6}
              envMapIntensity={0.35}
            />
          </mesh>
          {/* Speaker / Camera Pill */}
          <mesh position={[0, phoneScreenH * 0.5 + 0.014, 0.033]}>
            <boxGeometry args={[0.14, 0.009, 0.004]} />
            <meshBasicMaterial color="#0b0b0d" />
          </mesh>
          <mesh position={[0, -phoneH * 0.5 - 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.92, 0.62]} />
            <meshBasicMaterial
              map={shadowTex}
              transparent
              depthWrite={false}
              opacity={palette.dark ? 0.72 : 0.52}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function ProjectDevice3D({
  flat,
  compact = false,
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
  onError,
  onDragChange,
  onOrbitedChange,
}: {
  flat: boolean;
  compact?: boolean;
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
  onError?: () => void;
  onDragChange: (dragging: boolean) => void;
  onOrbitedChange: (orbited: boolean) => void;
}) {
  const requestFrame = useRef<(() => void) | null>(null);
  const pointerOffset = useRef({ x: 0, y: 0, hovered: false });
  const palette = DARK_PALETTE;

  return (
    <div
      className="stage-3d-canvas"
      onPointerMove={event => {
        if (event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointerOffset.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointerOffset.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        pointerOffset.current.hovered = true;
        requestFrame.current?.();
      }}
      onPointerLeave={() => {
        pointerOffset.current.hovered = false;
        pointerOffset.current.x = 0;
        pointerOffset.current.y = 0;
        requestFrame.current?.();
      }}
    >
      <Canvas
        dpr={[2, 2.5]}
        frameloop={activeInView ? "demand" : "never"}
        onCreated={state => {
          requestFrame.current = state.invalidate;
        }}
        camera={{ position: [0, 0.02, compact ? 3.74 : 4.1], fov: 33 }}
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
        <directionalLight
          position={[4, 5, 4]}
          intensity={palette.dark ? 2.0 : 1.75}
          color="#ffffff"
        />
        <pointLight position={[-3.5, 1, 3]} intensity={1.1} color={palette.accent} />
        <pointLight position={[3.5, -1, 2.5]} intensity={1.1} color={palette.teal} />

        <DeviceRigScene
          flat={flat}
          compact={compact}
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
          onError={onError}
          onDragChange={onDragChange}
          onOrbitedChange={onOrbitedChange}
        />
      </Canvas>
    </div>
  );
}
