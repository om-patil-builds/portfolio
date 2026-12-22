"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { mountStudioEnvironment } from "@/lib/studio-environment";
import { createPrismUniforms, PRISM_FRAGMENT_SHADER, PRISM_VERTEX_SHADER } from "./shaders/refraction-prism";

type Palette = {
  primary: string;
  secondary: string;
  tertiary: string;
  metal: string;
  dark: boolean;
};

function readPalette(): Palette {
  const dark = document.documentElement.dataset.theme === "dark";
  return dark
    ? {
        primary: "#ffb4ab",
        secondary: "#80d5cb",
        tertiary: "#a0caff",
        metal: "#6f7077",
        dark: true,
      }
    : {
        primary: "#93000b",
        secondary: "#006a63",
        tertiary: "#00497f",
        metal: "#c9c4ce",
        dark: false,
      };
}

function OpticalInstrument({
  activeMode,
  palette,
  pointerOffset,
  onDragChange,
}: {
  activeMode: number;
  palette: Palette;
  pointerOffset: React.MutableRefObject<{ x: number; y: number }>;
  onDragChange: (dragging: boolean) => void;
}) {
  const rootGroup = useRef<THREE.Group>(null);
  const outerRing = useRef<THREE.Group>(null);
  const innerRing = useRef<THREE.Group>(null);
  const crystalGroup = useRef<THREE.Group>(null);
  const fresnelRef = useRef<THREE.ShaderMaterial>(null);

  const dragState = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    rotX: 0.28,
    rotY: 0.45,
    velX: 0,
    velY: 0,
  });

  const modeSpinTarget = useRef(0);
  const prevMode = useRef(activeMode);

  useEffect(() => {
    if (prevMode.current !== activeMode) {
      prevMode.current = activeMode;
      modeSpinTarget.current += Math.PI * 0.65;
    }
  }, [activeMode]);

  const modeAccent = useMemo(() => {
    if (activeMode === 1) return palette.secondary;
    if (activeMode === 2) return palette.tertiary;
    return palette.primary;
  }, [activeMode, palette]);

  const secondaryAccent = useMemo(
    () => (activeMode === 1 ? palette.primary : palette.secondary),
    [activeMode, palette],
  );

  const initialUniforms = useMemo(() => createPrismUniforms("#93000b", "#006a63"), []);

  useEffect(() => {
    const mat = fresnelRef.current;
    if (!mat) return;
    mat.uniforms.uPrimary.value.set(modeAccent);
    mat.uniforms.uSecondary.value.set(secondaryAccent);
    mat.uniforms.uIntensity.value = palette.dark ? 0.56 : 0.44;
  }, [modeAccent, secondaryAccent, palette.dark]);

  const caliperAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (fresnelRef.current) {
      fresnelRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }

    const drag = dragState.current;
    if (!drag.active) {
      drag.rotY += drag.velY;
      drag.rotX += drag.velX;
      drag.velX *= Math.exp(-dt * 5.5);
      drag.velY *= Math.exp(-dt * 5.5);
      // Gentle architectural precession when idle
      drag.rotY += dt * 0.24;
    }

    if (rootGroup.current) {
      const targetX = drag.rotX + pointerOffset.current.y * 0.24;
      const targetY = drag.rotY + modeSpinTarget.current + pointerOffset.current.x * 0.34;
      rootGroup.current.rotation.x = THREE.MathUtils.damp(rootGroup.current.rotation.x, targetX, 8, dt);
      rootGroup.current.rotation.y = THREE.MathUtils.damp(rootGroup.current.rotation.y, targetY, 8, dt);
    }

    if (outerRing.current) {
      outerRing.current.rotation.z += dt * 0.16;
    }
    if (innerRing.current) {
      innerRing.current.rotation.x -= dt * 0.22;
    }
    if (crystalGroup.current) {
      crystalGroup.current.rotation.y += dt * 0.18;
    }
  });

  function handlePointerDown(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    const target = e.target as HTMLElement | null;
    target?.setPointerCapture?.(e.pointerId);
    dragState.current.active = true;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
    dragState.current.velX = 0;
    dragState.current.velY = 0;
    onDragChange(true);
  }

  function handlePointerMove(e: ThreeEvent<PointerEvent>) {
    if (!dragState.current.active) return;
    e.stopPropagation();
    const dx = e.clientX - dragState.current.lastX;
    const dy = e.clientY - dragState.current.lastY;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
    dragState.current.rotY += dx * 0.014;
    dragState.current.rotX += dy * 0.014;
    dragState.current.velY = dx * 0.004;
    dragState.current.velX = dy * 0.004;
  }

  function handlePointerUp(e: ThreeEvent<PointerEvent>) {
    if (!dragState.current.active) return;
    const target = e.target as HTMLElement | null;
    target?.releasePointerCapture?.(e.pointerId);
    dragState.current.active = false;
    onDragChange(false);
  }

  return (
    <group
      ref={rootGroup}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Invisible generous pointer hit target for effortless dragging */}
      <mesh visible={false}>
        <sphereGeometry args={[1.28, 12, 12]} />
        <meshBasicMaterial />
      </mesh>

      {/* Outer Brushed-Titanium Gimbal Ring + Precision Calipers */}
      <group ref={outerRing} rotation={[0.35, 0.15, 0]}>
        <mesh>
          <torusGeometry args={[1.08, 0.026, 20, 72]} />
          <meshStandardMaterial color={palette.metal} metalness={0.92} roughness={0.22} />
        </mesh>
        {caliperAngles.map(angle => (
          <mesh
            key={angle}
            position={[Math.cos(angle) * 1.08, Math.sin(angle) * 1.08, 0]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[0.09, 0.032, 0.045]} />
            <meshStandardMaterial color={modeAccent} metalness={0.65} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Inner Cantilevered Axis Ring */}
      <group ref={innerRing} rotation={[Math.PI * 0.32, Math.PI * 0.25, 0]}>
        <mesh>
          <torusGeometry args={[0.88, 0.02, 16, 64]} />
          <meshStandardMaterial color={palette.metal} metalness={0.9} roughness={0.25} />
        </mesh>
      </group>

      {/* Chamfered Refractive Optical Crystal Core */}
      <group ref={crystalGroup}>
        {/* Central Hexagonal Prism Body */}
        <mesh>
          <cylinderGeometry args={[0.58, 0.58, 0.34, 6, 1]} />
          <meshPhysicalMaterial
            color={palette.dark ? "#f2eef6" : "#ffffff"}
            transmission={palette.dark ? 0.84 : 0.72}
            opacity={1}
            transparent
            ior={1.48}
            thickness={0.9}
            roughness={0.07}
            metalness={0.02}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            iridescence={0.55}
            iridescenceIOR={1.34}
            sheen={0.7}
            sheenColor={palette.dark ? secondaryAccent : "#ffffff"}
            envMapIntensity={palette.dark ? 1.85 : 2.2}
            attenuationColor={palette.dark ? modeAccent : "#fff7f8"}
            attenuationDistance={1.85}
          />
        </mesh>

        {/* Upper Beveled Crown */}
        <mesh position={[0, 0.33, 0]}>
          <cylinderGeometry args={[0.09, 0.58, 0.32, 6, 1]} />
          <meshPhysicalMaterial
            color={palette.dark ? "#f2eef6" : "#ffffff"}
            transmission={palette.dark ? 0.84 : 0.72}
            opacity={1}
            transparent
            ior={1.48}
            thickness={0.75}
            roughness={0.07}
            clearcoat={1.0}
            iridescence={0.55}
            sheen={0.7}
            sheenColor={palette.dark ? modeAccent : "#ffffff"}
            envMapIntensity={palette.dark ? 1.85 : 2.2}
            attenuationColor={palette.dark ? secondaryAccent : "#f3fbfa"}
            attenuationDistance={1.85}
          />
        </mesh>

        {/* Lower Beveled Crown */}
        <mesh position={[0, -0.33, 0]}>
          <cylinderGeometry args={[0.58, 0.09, 0.32, 6, 1]} />
          <meshPhysicalMaterial
            color={palette.dark ? "#f2eef6" : "#ffffff"}
            transmission={palette.dark ? 0.84 : 0.72}
            opacity={1}
            transparent
            ior={1.48}
            thickness={0.75}
            roughness={0.07}
            clearcoat={1.0}
            iridescence={0.55}
            sheen={0.7}
            sheenColor={palette.dark ? secondaryAccent : "#ffffff"}
            envMapIntensity={palette.dark ? 1.85 : 2.2}
            attenuationColor={palette.dark ? modeAccent : "#fff7f8"}
            attenuationDistance={1.85}
          />
        </mesh>

        {/* Spectral Fresnel Edge Dispersion Shell */}
        <mesh scale={1.02}>
          <cylinderGeometry args={[0.58, 0.58, 0.34, 6, 1]} />
          <shaderMaterial
            ref={fresnelRef}
            vertexShader={PRISM_VERTEX_SHADER}
            fragmentShader={PRISM_FRAGMENT_SHADER}
            uniforms={initialUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Interlocking Internal "OP" Optical Core Filaments */}
        <mesh position={[-0.14, 0, 0]} rotation={[0.18, 0.2, 0]}>
          <torusGeometry args={[0.19, 0.036, 16, 40]} />
          <meshStandardMaterial
            color={modeAccent}
            emissive={modeAccent}
            emissiveIntensity={palette.dark ? 1.15 : 0.75}
            roughness={0.18}
            metalness={0.35}
          />
        </mesh>
        <mesh position={[0.14, 0, 0]} rotation={[-0.18, -0.2, 0]}>
          <torusGeometry args={[0.19, 0.036, 16, 40]} />
          <meshStandardMaterial
            color={secondaryAccent}
            emissive={secondaryAccent}
            emissiveIntensity={palette.dark ? 1.15 : 0.75}
            roughness={0.18}
            metalness={0.35}
          />
        </mesh>
      </group>
    </group>
  );
}

function StudioEnv({ palette }: { palette: Palette }) {
  const { gl, scene } = useThree();
  useEffect(
    () =>
      mountStudioEnvironment(gl, scene, {
        accent: palette.primary,
        teal: palette.secondary,
        dark: palette.dark,
      }),
    [gl, scene, palette.primary, palette.secondary, palette.dark],
  );
  return null;
}

export function HeroPrism3D({
  activeMode,
  activeInView,
  onDragChange,
}: {
  activeMode: number;
  activeInView: boolean;
  onDragChange: (dragging: boolean) => void;
}) {
  const [palette, setPalette] = useState<Palette>(() =>
    typeof document !== "undefined" ? readPalette() : readPaletteFallback(),
  );
  const pointerOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const themeObserver = new MutationObserver(() => setPalette(readPalette()));
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerOffset.current.x = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerOffset.current.y = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={activeInView ? "always" : "never"}
      camera={{ position: [0, 0, 3.65], fov: 35 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: palette.dark ? 1.18 : 1.06,
      }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={palette.dark ? 0.72 : 1.05} />
      <directionalLight position={[3.5, 4, 4]} intensity={palette.dark ? 2.2 : 1.95} color="#ffffff" />
      <pointLight position={[-2.5, -1.5, 2.5]} intensity={2.1} color={palette.primary} />
      <pointLight position={[2.5, 1.5, -2]} intensity={1.9} color={palette.secondary} />

      <StudioEnv palette={palette} />

      <OpticalInstrument
        activeMode={activeMode}
        palette={palette}
        pointerOffset={pointerOffset}
        onDragChange={onDragChange}
      />
    </Canvas>
  );
}

function readPaletteFallback(): Palette {
  return {
    primary: "#93000b",
    secondary: "#006a63",
    tertiary: "#00497f",
    metal: "#c9c4ce",
    dark: false,
  };
}
