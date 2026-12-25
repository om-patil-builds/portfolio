// The grid occupies only the lower 44% of the photograph. Coordinates are in
// the original, uncropped image; +Y is up in GLSL and down in the depth atlas authoring code.
const projection = /* glsl */ `
  uniform sampler2D uDepth;
  uniform vec2 uTilt;

  vec4 projectCloth(vec2 coord, float lift, vec2 drift) {
    float height = texture2D(uDepth, coord).r;
    vec2 xy = coord * 2.0 - 1.0;
    float z = height * 0.045 + lift;
    // Off-axis perspective about the original photographic projection.
    xy += uTilt * z + drift;
    xy = (xy - vec2(0.0, -0.48)) / (1.0 - lift)
       + vec2(0.0, -0.48);
    return vec4(xy, -z, 1.0);
  }
`;

export const clothVertex = /* glsl */ `
  ${projection}
  varying vec2 vUv;
  void main() {
    vUv = vec2(uv.x, uv.y * 0.44);
    gl_Position = projectCloth(vUv, 0.0, vec2(0.0));
  }
`;

export const clothFragment = /* glsl */ `
  uniform sampler2D uTexture;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uTexture, vUv);
    if (c.a < 0.001) discard;
    gl_FragColor = vec4(c.rgb / c.a, c.a);
  }
`;

export const wireFragment = /* glsl */ `
  uniform sampler2D uTexture;
  uniform sampler2D uDepth;
  uniform vec3 uPrimary;
  varying vec2 vUv;
  void main() {
    float mask = smoothstep(0.02, 0.3, texture2D(uDepth, vUv).r)
               * smoothstep(0.75, 0.99, texture2D(uTexture, vUv).a);
    if (mask < 0.01) discard;
    gl_FragColor = vec4(mix(vec3(0.85), uPrimary, 0.35), mask * 0.41);
  }
`;

export const particleVertex = /* glsl */ `
  ${projection}
  uniform sampler2D uTexture;
  uniform vec2 uOrigin;
  uniform float uWave;
  uniform float uPointSize;
  varying vec4 vColor;

  void main() {
    vec2 home = position.xy;
    vec2 origin = vec2(uOrigin.x, 1.0 - uOrigin.y);
    vec2 delta = home - origin;
    float distanceToCrest = (length(delta) - uWave) / 0.12;
    float envelope = exp(-distanceToCrest * distanceToCrest * 1.6);
    float lift = envelope * (0.045 + position.z * 0.095);
    vec2 drift = normalize(delta + vec2(0.0001)) * lift * 0.48;
    gl_Position = projectCloth(home, lift, drift + vec2(-0.16, 0.26) * lift);
    vec4 sampleColor = texture2D(uTexture, home);
    float mask = smoothstep(0.02, 0.20, texture2D(uDepth, home).r)
               * smoothstep(0.72, 0.99, sampleColor.a);
    // Restrict both the source and the flight path to fabric below the collar.
    vec2 landing = gl_Position.xy * 0.5 + 0.5;
    vec2 collar = (landing - vec2(0.53, 0.50)) / vec2(0.17, 0.24);
    mask *= smoothstep(1.0, 1.15, length(collar)) * (1.0 - smoothstep(-0.22, -0.13, gl_Position.y));
    vColor = vec4(sampleColor.rgb / max(sampleColor.a, 0.001), mask * envelope * 0.95);
    gl_PointSize = uPointSize * (0.5 + position.z) * (1.0 + lift * 4.0);
    if (vColor.a < 0.015) gl_Position = vec4(2., 2., 2., 1.);
  }
`;

export const particleFragment = /* glsl */ `
  varying vec4 vColor;
  void main() {
    vec2 edge = abs(gl_PointCoord * 2.0 - 1.0);
    float rim = smoothstep(0.62, 1.0, max(edge.x, edge.y));
    gl_FragColor = vec4(mix(vColor.rgb, vec3(0.86), rim * 0.24), vColor.a);
  }
`;
