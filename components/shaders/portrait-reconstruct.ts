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
  uniform float uWave;        // radius from the replay point, -1 when inactive
  uniform vec2 uOrigin;
  uniform vec2 uPointer;      // normalized 0..1 top-left origin
  uniform vec2 uVelocityVec;  // smoothed directional pointer velocity
  uniform float uLensAlpha;   // 0..1 smooth cursor dispersion envelope
  uniform float uVelocity;    // scalar speed magnitude
  uniform vec3 uPrimary;      // theme carmine / coral

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 uv = vUv;
    vec2 photo = vec2(uv.x, 1.0 - uv.y);

    // Fixed to the uncropped portrait. Keep the face, neck and collar entirely
    // on the original photo, feathering the effect into the lapels.
    vec2 collar = (photo - vec2(0.515, 0.41)) / vec2(0.225, 0.31);
    float cloth = smoothstep(1.0, 1.24, dot(collar, collar)) * smoothstep(0.48, 0.56, photo.y);
    if (cloth < 0.001) discard;

    float waveField = 0.0;
    float waveCrest = 0.0;
    vec2 waveDisplace = vec2(0.0);

    // Anchor the wave and all subdivisions to the same square pixel grid.
    const vec2 grid = vec2(36.0);
    vec2 coarseCell = floor(uv * grid);
    float rnd = hash21(coarseCell);
    if (uWave >= -0.2 && uWave <= 1.25) {
      vec2 center = (coarseCell + 0.5) / grid;
      vec2 offset = center - vec2(uOrigin.x, 1.0 - uOrigin.y);
      float dist = length(offset) - uWave + (rnd - 0.5) * 0.054;
      float bandNorm = dist / 0.094;
      float crestNorm = (dist + 0.022) / 0.028;
      float band = exp(-(bandNorm * bandNorm));
      waveCrest = exp(-(crestNorm * crestNorm));

      waveField = smoothstep(0.10, 0.90, band * (0.72 + 0.48 * rnd));
      waveDisplace = offset * ((rnd - 0.5) * 0.025 * band);
    }

    // Motion above the jacket glides along the shoulders. Faster gestures
    // pull an elongated wake, which settles back into the same grid.
    float cursorField = 0.0;
    float coreField = 0.0;
    float highlight = 0.0;
    vec2 cursorDisplace = vec2(0.0);
    if (uLensAlpha > 0.002) {
      float shoulder = 0.76 - 0.166 * smoothstep(0.02, 0.25, abs(uPointer.x - 0.515));
      vec2 pointerUv = vec2(uPointer.x, 1.0 - max(shoulder, uPointer.y));
      vec2 delta = uv - pointerUv;
      vec2 trailDir = vec2(-uVelocityVec.x, uVelocityVec.y);
      float d = length(delta - trailDir * 0.028);
      float outerRadius = 0.145 + min(uVelocity * 0.022, 0.035);
      float innerRadius = outerRadius * 0.56;

      cursorField = (1.0 - smoothstep(0.01, outerRadius, d)) * uLensAlpha;
      coreField = (1.0 - smoothstep(0.0, innerRadius, d)) * uLensAlpha;
      float facet = abs(delta.x - 0.46 * delta.y + (rnd - 0.5) * 0.02);
      highlight = (1.0 - smoothstep(0.0, 0.048, facet)) * cursorField;

      cursorDisplace = trailDir * (0.012 * cursorField) + delta * ((rnd - 0.5) * 0.24 * coreField);
    }

    float effect = clamp(max(waveField, cursorField), 0.0, 1.0);
    if (effect < 0.003) {
      discard;
    }

    // Resolve each block into four smaller blocks without moving its boundaries.
    float strength = max(coreField, waveCrest);
    float detail = 4.0 - 2.0 * step(.22, strength) - step(.66, strength);
    vec2 cellDensity = grid * detail;
    vec2 displacedUv = uv + waveDisplace + cursorDisplace;
    vec2 snappedUv = (floor(displacedUv * cellDensity) + 0.5) / cellDensity;

    vec2 cellFrac = fract(displacedUv * cellDensity);
    float edgeDist = min(min(cellFrac.x, 1.0 - cellFrac.x), min(cellFrac.y, 1.0 - cellFrac.y));
    float seam = 1.0 - smoothstep(0.0, 0.052, edgeDist);

    // A shifted cell must have coverage both at the sample and on the silhouette.
    vec2 sampleUv = mix(displacedUv, snappedUv, effect * 0.90);
    vec4 sampleColor = texture2D(uTexture, sampleUv);
    float coverage = sampleColor.a * texture2D(uTexture, uv).a;
    if (coverage < 0.01) discard;
    // Filter in premultiplied space, then return straight alpha for the canvas.
    vec3 reconstructed = sampleColor.rgb / sampleColor.a;

    // A raking reflection catches the leading facets. A few resolve in the
    // same carmine as the loose SVG pixels just outside the silhouette.
    float glint = max(waveCrest, highlight);
    float accent = step(0.936, rnd);
    vec3 tint = mix(vec3(1.0), uPrimary, accent);
    float sheen = glint * (0.075 + 0.15 * rnd + 0.38 * accent);
    float edge = seam * (0.16 * effect + 0.28 * glint);
    vec3 outColor = mix(reconstructed, tint, min(0.86, sheen + edge));
    gl_FragColor = vec4(outColor, cloth * coverage * effect * 0.84);
  }
`;
