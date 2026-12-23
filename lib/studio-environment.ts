import * as THREE from "three";

export function mountStudioEnvironment(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  { accent, teal, dark }: { accent: string; teal: string; dark: boolean },
): () => void {
  const pmrem = new THREE.PMREMGenerator(gl);

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(dark ? "#16161a" : "#f4eff6");

  const panels: {
    pos: [number, number, number];
    size: [number, number];
    color: string;
    intensity: number;
  }[] = [
    { pos: [0, 4.5, 2.5], size: [7, 2.6], color: "#ffffff", intensity: dark ? 2.4 : 3.2 },
    { pos: [0, -3.5, 2.5], size: [6, 2.5], color: "#fbf8fc", intensity: dark ? 1.8 : 2.6 },
    { pos: [-4.5, 0.5, 2], size: [3.2, 5], color: accent, intensity: 2.2 },
    { pos: [4.5, -0.5, 2], size: [3.2, 5], color: teal, intensity: 2.2 },
  ];

  const disposables: { dispose: () => void }[] = [];

  for (const panel of panels) {
    const geo = new THREE.PlaneGeometry(panel.size[0], panel.size[1]);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(panel.color).multiplyScalar(panel.intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(panel.pos[0], panel.pos[1], panel.pos[2]);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    disposables.push(geo, mat);
  }

  // The studio only contains four broad light panels. Small cube faces suffice.
  const target = pmrem.fromScene(envScene, 0.04, 0.1, 100, { size: 64 });
  for (const item of disposables) item.dispose();
  pmrem.dispose();

  scene.environment = target.texture;
  return () => {
    if (scene.environment === target.texture) {
      scene.environment = null;
    }
    target.dispose();
  };
}

export function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  segments = 3,
): THREE.ExtrudeGeometry {
  const r = Math.min(radius, width * 0.45, height * 0.45);
  const bevel = Math.min(r * 0.35, depth * 0.16);
  const innerW = Math.max(0.01, width - bevel * 2);
  const innerH = Math.max(0.01, height - bevel * 2);
  const hw = innerW / 2;
  const hh = innerH / 2;
  const cr = Math.max(0.002, r - bevel);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + cr, -hh);
  shape.lineTo(hw - cr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  shape.lineTo(hw, hh - cr);
  shape.quadraticCurveTo(hw, hh, hw - cr, hh);
  shape.lineTo(-hw + cr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  shape.lineTo(-hw, -hh + cr);
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, depth - bevel * 2),
    bevelEnabled: true,
    bevelSegments: segments,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: segments * 2,
  });
  geometry.center();
  return geometry;
}
