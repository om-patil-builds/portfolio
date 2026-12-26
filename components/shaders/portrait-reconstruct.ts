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
  uniform float uProgress; // 0.0 -> 1.0 entrance progression
  uniform vec3 uAccent;    // coral accent (#ff8474)

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 uv = vUv;
    vec4 exactColor = texture2D(uTexture, uv);
    if (exactColor.a < 0.004) discard;

    // Architectural grid for progressive tile-to-pixel resolution.
    const float baseGrid = 32.0;
    vec2 coarseCell = floor(uv * baseGrid);
    vec2 cellCenter = (coarseCell + 0.5) / baseGrid;
    float rnd = hash21(coarseCell);

    // Keep the facial region higher-resolution and cohesive from the first moment it resolves.
    float faceZone = smoothstep(0.46, 0.60, cellCenter.y);

    // Cinematic bottom-to-top + inward sweep with subtle per-cell organic stagger.
    float stagger = rnd * mix(0.14, 0.045, faceZone);
    float sweep = cellCenter.y * 0.54 + abs(cellCenter.x - 0.5) * 0.12 + stagger;
    float revealAt = sweep * 0.84;
    float localT = clamp((uProgress - revealAt) / 0.36, 0.0, 1.0);
    if (localT <= 0.001) discard;

    float eased = 1.0 - pow(1.0 - localT, 3.0);

    float startDetail = mix(1.0, 3.0, step(0.5, faceZone));
    float detail = startDetail + step(0.28, localT) * startDetail + step(0.58, localT) * 2.0;
    vec2 density = vec2(baseGrid * detail);

    // Subtle upward settle that resolves cleanly to exact coordinates.
    float settle = (1.0 - eased) * mix(0.014, 0.006, faceZone);
    vec2 motionUv = clamp(uv - vec2(0.0, settle), 0.001, 0.999);
    vec2 snappedUv = (floor(motionUv * density) + 0.5) / density;

    // Smoothly converge from quantized pixel tiles into native photographic clarity.
    float lockIn = smoothstep(0.68, 0.96, localT);
    vec2 sampleUv = mix(snappedUv, uv, lockIn);
    vec4 sampleColor = texture2D(uTexture, sampleUv);

    // Preserve silhouette fidelity: fall back to exact pixel on edge cells whose center falls outside alpha.
    vec3 straightExact = exactColor.rgb / max(exactColor.a, 0.0001);
    vec3 straightSample = sampleColor.a > 0.05
      ? sampleColor.rgb / sampleColor.a
      : straightExact;
    vec3 baseRgb = mix(straightSample, straightExact, lockIn);

    // Restrained optical seam and leading coral crest during mid-reconstruction only.
    float activeBand = sin(localT * 3.14159265) * (1.0 - smoothstep(0.64, 0.94, localT));
    vec2 cellFrac = fract(motionUv * density);
    float edgeDist = min(min(cellFrac.x, 1.0 - cellFrac.x), min(cellFrac.y, 1.0 - cellFrac.y));
    float seam = (1.0 - smoothstep(0.0, 0.065, edgeDist)) * activeBand;

    float coralCell = step(0.82, rnd);
    vec3 glintColor = mix(vec3(0.965, 0.957, 0.933), uAccent, coralCell);
    float glintStrength = activeBand * mix(0.16, 0.06, faceZone) * (0.25 + 0.75 * coralCell)
                        + seam * mix(0.14, 0.05, faceZone);

    vec3 outRgb = mix(baseRgb, glintColor, clamp(glintStrength, 0.0, 0.34));
    float outAlpha = exactColor.a * smoothstep(0.0, 0.34, localT);

    gl_FragColor = vec4(outRgb * outAlpha, outAlpha);
  }
`;
