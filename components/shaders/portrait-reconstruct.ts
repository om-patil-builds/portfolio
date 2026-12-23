export const PORTRAIT_VERTEX_SHADER = /* glsl */ `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

export const PORTRAIT_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform vec2 uUvScale;
  uniform vec2 uUvOffset;
  uniform float uTime;
  uniform float uWave;        // -0.2 .. 1.24 sweep progress, < 0 inactive
  uniform vec2 uPointer;      // normalized 0..1 top-left origin
  uniform vec2 uVelocityVec;  // smoothed directional pointer velocity
  uniform float uLensAlpha;   // 0..1 smooth cursor dispersion envelope
  uniform float uVelocity;    // scalar speed magnitude
  uniform vec3 uPrimary;      // theme carmine / coral
  uniform vec3 uSecondary;    // theme teal

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec2 toCoverUv(vec2 uv) {
    vec2 centered = (uv - 0.5) * uUvScale + 0.5 + uUvOffset;
    return clamp(centered, 0.001, 0.999);
  }

  void main() {
    vec2 uv = vUv;
    vec2 pointerUv = vec2(uPointer.x, 1.0 - uPointer.y);

    float waveField = 0.0;
    float waveCrest = 0.0;
    vec2 waveDisplace = vec2(0.0);

    // 1. Two-stage optical scan & reconstruction wavefront
    if (uWave >= -0.2 && uWave <= 1.25) {
      float diag = (uv.x * 0.65 + (1.0 - uv.y) * 0.35);
      float dist = diag - uWave;
      float bandNorm = dist / 0.115;
      float crestNorm = (dist + 0.022) / 0.028;
      float band = exp(-(bandNorm * bandNorm));
      waveCrest = exp(-(crestNorm * crestNorm));

      vec2 coarseCell = floor(uv * 48.0);
      float rnd = hash21(coarseCell);
      waveField = smoothstep(0.10, 0.90, band * (0.72 + 0.48 * rnd));
      waveDisplace = vec2(rnd - 0.5, fract(rnd * 17.3) - 0.5) * (0.016 * band);
    }

    // 2. Smooth cursor-driven kinetic pixel dispersion & elastic reconstruction
    float cursorField = 0.0;
    float coreField = 0.0;
    vec2 cursorDisplace = vec2(0.0);
    if (uLensAlpha > 0.002) {
      float aspect = uResolution.x / max(uResolution.y, 1.0);
      vec2 delta = (uv - pointerUv) * vec2(aspect, 1.0);
      float d = length(delta);

      float outerRadius = 0.215 + min(uVelocity * 0.028, 0.048);
      float innerRadius = outerRadius * 0.56;

      cursorField = smoothstep(outerRadius, 0.01, d) * uLensAlpha;
      coreField = smoothstep(innerRadius, 0.0, d) * uLensAlpha;

      vec2 trailDir = vec2(-uVelocityVec.x, uVelocityVec.y);
      vec2 radialDir = delta / max(d, 0.0001);
      float cellNoise = hash21(floor(uv * 52.0) + 3.7) - 0.5;

      cursorDisplace =
        (trailDir * (0.020 * cursorField)) +
        (radialDir * (0.0055 * coreField)) +
        (vec2(cellNoise, fract(cellNoise * 9.1) - 0.5) * (0.0065 * coreField));
    }

    float effect = clamp(max(waveField, cursorField), 0.0, 1.0);
    if (effect < 0.003) {
      discard;
    }

    // Adaptive voxel density: fine perimeter lattice tightening into architectural voxels near core
    float cellDensity = mix(82.0, 44.0, clamp(max(coreField, waveCrest), 0.0, 1.0));
    vec2 displacedUv = uv + waveDisplace + cursorDisplace;
    vec2 snappedUv = (floor(displacedUv * cellDensity) + 0.5) / cellDensity;

    vec2 cellFrac = fract(displacedUv * cellDensity);
    float edgeDist = min(min(cellFrac.x, 1.0 - cellFrac.x), min(cellFrac.y, 1.0 - cellFrac.y));
    float seam = smoothstep(0.068, 0.0, edgeDist);

    vec2 sampleUv = mix(toCoverUv(displacedUv), toCoverUv(snappedUv), clamp(effect * 0.90, 0.0, 1.0));

    // Subtle optical chromatic micro-dispersion (restrained & glass-accurate)
    float chroma = (0.0030 * effect) + (0.0038 * waveCrest);
    float r = texture2D(uTexture, sampleUv + vec2(chroma, 0.0)).r;
    float g = texture2D(uTexture, sampleUv).g;
    float b = texture2D(uTexture, sampleUv - vec2(chroma, 0.0)).b;
    vec3 reconstructed = vec3(r, g, b);

    float luma = dot(reconstructed, vec3(0.299, 0.587, 0.114));
    float pairPick = step(0.5, hash21(floor(displacedUv * cellDensity) + 11.4));
    vec3 seamTint = mix(uPrimary, uSecondary, pairPick);

    vec3 outColor = mix(
      reconstructed,
      mix(reconstructed, seamTint * (0.58 + luma * 0.65), 0.72),
      seam * (0.38 * effect + 0.48 * waveCrest)
    );
    outColor += seamTint * (waveCrest * 0.18);

    gl_FragColor = vec4(outColor, clamp(effect * 0.94, 0.0, 0.95));
  }
`;
