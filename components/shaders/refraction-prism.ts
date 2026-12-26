import * as THREE from "three";

export const PRISM_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const PRISM_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    // Schlick Fresnel grazing highlight with dual-hue spectral dispersion
    float fresnel = pow(1.0 - ndotv, 2.6);
    float phase = sin(N.x * 4.5 + N.y * 3.2 + uTime * 1.1) * 0.5 + 0.5;
    vec3 spectral = mix(uPrimary, uSecondary, phase);

    float alpha = fresnel * uIntensity;
    gl_FragColor = vec4(spectral * (0.65 + fresnel * 0.85), alpha);
  }
`;

export function createPrismUniforms(primary: string, secondary: string) {
  return {
    uPrimary: { value: new THREE.Color(primary) },
    uSecondary: { value: new THREE.Color(secondary) },
    uTime: { value: 0 },
    uIntensity: { value: 0.44 },
  };
}
