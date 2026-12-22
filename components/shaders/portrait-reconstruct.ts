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
  uniform float uWave;       // -0.25 .. 1.25 sweep progress, < 0 inactive
  uniform vec2 uPointer;     // normalized 0..1 top-left origin
  uniform float uLensAlpha;  // 0..1 hover lens intensity
  uniform float uVelocity;   // smoothed pointer speed
  uniform vec3 uPrimary;     // theme oxblood / coral
  uniform vec3 uSecondary;   // theme teal

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec2 toCoverUv(vec2 uv) {
    // WebGL vUv.y goes bottom->top (0..1); map to image cover coordinates cleanly
    vec2 centered = (uv - 0.5) * uUvScale + 0.5 + uUvOffset;
    return clamp(centered, 0.001, 0.999);
  }

  void main() {
    vec2 uv = vUv;
    vec2 pointerUv = vec2(uPointer.x, 1.0 - uPointer.y);

    float waveAlpha = 0.0;
    vec2 waveOffset = vec2(0.0);
    float edgeHighlight = 0.0;
    float gridSize = 54.0;

    // 1. Diagonal Pixel Reconstruction Wavefront
    if (uWave >= -0.2 && uWave <= 1.25) {
      float diag = (uv.x * 0.62 + (1.0 - uv.y) * 0.38);
      float dist = diag - uWave;
      float band = exp(-pow(dist / 0.115, 2.0));
      float leadEdge = exp(-pow((dist + 0.025) / 0.036, 2.0));

      vec2 coarseCell = floor(uv * 54.0);
      float rnd = hash21(coarseCell);
      float cellGate = smoothstep(0.12, 0.95, band * (0.68 + 0.52 * rnd));

      waveAlpha = cellGate;
      edgeHighlight = leadEdge * (0.55 + 0.45 * rnd);
      waveOffset = (vec2(rnd - 0.5, fract(rnd * 13.7) - 0.5)) * (0.018 * band);
    }

    // 2. Cursor-Reactive Optical Lens & Micro-Lattice
    float lensMask = 0.0;
    vec2 lensOffset = vec2(0.0);
    if (uLensAlpha > 0.002) {
      float aspect = uResolution.x / max(uResolution.y, 1.0);
      vec2 delta = (uv - pointerUv) * vec2(aspect, 1.0);
      float d = length(delta);
      float radius = 0.175 + min(uVelocity * 0.04, 0.045);
      lensMask = smoothstep(radius, 0.015, d) * uLensAlpha;

      float pulse = 1.0 + sin(d * 42.0 - uTime * 5.0) * 0.08;
      lensOffset = normalize(delta + vec2(0.0001)) * (0.0065 * lensMask * pulse);
      gridSize = mix(54.0, 76.0, lensMask);
    }

    float totalEffect = clamp(max(waveAlpha, lensMask), 0.0, 1.0);
    if (totalEffect < 0.003) {
      discard;
    }

    // Quantized pixel cell coordinates + local cell border line
    vec2 gridUv = (floor((uv + waveOffset) * gridSize) + 0.5) / gridSize;
    vec2 cellFrac = fract((uv + waveOffset) * gridSize);
    float cellBorder = smoothstep(0.08, 0.0, min(min(cellFrac.x, 1.0 - cellFrac.x), min(cellFrac.y, 1.0 - cellFrac.y)));

    vec2 sampleUv = mix(toCoverUv(uv + lensOffset), toCoverUv(gridUv), totalEffect * 0.92);

    // Subtle RGB spectral dispersion along active wave / lens
    float chroma = (0.0038 * totalEffect) + (0.0045 * edgeHighlight);
    float r = texture2D(uTexture, sampleUv + vec2(chroma, 0.0)).r;
    float g = texture2D(uTexture, sampleUv).g;
    float b = texture2D(uTexture, sampleUv - vec2(chroma, 0.0)).b;
    vec3 reconstructed = vec3(r, g, b);

    // Luminance-weighted oxblood / teal cell telemetry tint
    float luma = dot(reconstructed, vec3(0.299, 0.587, 0.114));
    float toneSwitch = step(0.5, hash21(floor(uv * gridSize) + 7.1));
    vec3 accentColor = mix(uPrimary, uSecondary, toneSwitch);

    vec3 outColor = reconstructed;
    outColor = mix(outColor, accentColor * (0.55 + luma * 0.75), cellBorder * (0.38 * totalEffect + 0.45 * edgeHighlight));
    outColor += accentColor * (edgeHighlight * 0.22);

    gl_FragColor = vec4(outColor, clamp(totalEffect * 0.94, 0.0, 0.96));
  }
`;
