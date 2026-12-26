/**
 * Original procedural GLSL fragment shader presets (WebGL 1.0 compatible for universal support).
 * All shaders are written from first principles using standard noise, trig, and distance math.
 * Uniform contract: u_resolution (vec2), u_time (float), u_mouse (vec2), u_colorA/B/C (vec3).
 */

const SHARED_GLSL = `
precision mediump float;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec3 u_colorA;
uniform vec3 u_colorB;
uniform vec3 u_colorC;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}
`;

export const shaderPresets = {
  /** Smooth animated 3-stop gradient mesh */
  gradientMesh: `${SHARED_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float t = u_time * 0.25;
  vec2 p = uv + 0.14 * vec2(sin(uv.y * 4.0 + t), cos(uv.x * 3.5 - t));
  float n = fbm(p * 2.2 + t * 0.4);
  vec3 col = mix(u_colorA, u_colorB, smoothstep(0.15, 0.85, p.x + 0.2 * sin(t)));
  col = mix(col, u_colorC, smoothstep(0.25, 0.85, n));
  col *= 0.82 + 0.18 * (1.0 - distance(uv, vec2(0.5)));
  gl_FragColor = vec4(col * 0.45 + vec3(0.04, 0.05, 0.08), 1.0);
}`,

  /** Flowing vertical curtain aurora ribbons */
  auroraRibbons: `${SHARED_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float t = u_time * 0.35;
  float wave = sin(uv.x * 6.0 + t) * 0.16 + sin(uv.x * 11.0 - t * 0.7) * 0.08;
  float band = smoothstep(0.38, 0.0, abs(uv.y - 0.55 - wave));
  float band2 = smoothstep(0.45, 0.0, abs(uv.y - 0.42 + wave * 0.8));
  float shimmer = 0.65 + 0.35 * vnoise(vec2(uv.x * 18.0, t * 0.6));
  vec3 base = vec3(0.03, 0.04, 0.08);
  vec3 col = base + u_colorA * band * shimmer * 0.75 + u_colorC * band2 * 0.55;
  col += u_colorB * smoothstep(0.6, 0.0, distance(uv, vec2(0.5, 0.75))) * 0.18;
  gl_FragColor = vec4(col, 1.0);
}`,

  /** Vertical ribbed fluted glass optical distortion over drifting light field */
  flutedGlass: `${SHARED_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float ribs = 26.0;
  float flute = fract(uv.x * ribs) - 0.5;
  float refractOffset = sin(flute * 3.14159) * 0.055;
  float spec = pow(max(0.0, 1.0 - abs(flute * 2.0 - 0.25)), 5.0) * 0.22;
  vec2 sampleUv = vec2(uv.x + refractOffset + (u_mouse.x - 0.5) * 0.04, uv.y);
  float t = u_time * 0.32;
  float field = fbm(sampleUv * 3.0 + vec2(t * 0.25, -t * 0.18));
  vec3 col = mix(u_colorB * 0.25, u_colorA * 0.7, smoothstep(0.22, 0.78, sampleUv.x + field * 0.35));
  col = mix(col, u_colorC * 0.65, smoothstep(0.35, 0.88, 1.0 - sampleUv.y + sin(t) * 0.15));
  col += vec3(spec) * (0.65 + 0.35 * cos(flute * 6.2831));
  col += vec3(0.04, 0.05, 0.08);
  gl_FragColor = vec4(col, 1.0);
}`,

  /** Cellular Voronoi caustic field */
  voronoiCells: `${SHARED_GLSL}
void main() {
  vec2 uv = (gl_FragCoord.xy / u_resolution.xy) * 5.0;
  uv.x *= u_resolution.x / max(1.0, u_resolution.y);
  vec2 gv = fract(uv) - 0.5;
  vec2 id = floor(uv);
  float minDist = 1.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offs = vec2(float(x), float(y));
      float h = hash21(id + offs);
      vec2 p = offs + vec2(sin(u_time * 0.7 + h * 6.28), cos(u_time * 0.55 + h * 6.28)) * 0.38;
      minDist = min(minDist, length(gv - p));
    }
  }
  vec3 col = mix(vec3(0.04, 0.05, 0.09), u_colorA, smoothstep(0.0, 0.9, minDist) * 0.6);
  col += u_colorB * smoothstep(0.45, 0.85, minDist) * 0.38;
  gl_FragColor = vec4(col, 1.0);
}`,

  /** Fluid domain-warped swirl vortex */
  swirlVortex: `${SHARED_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy - 0.5;
  uv.x *= u_resolution.x / max(1.0, u_resolution.y);
  float r = length(uv);
  float a = atan(uv.y, uv.x) + r * 4.5 - u_time * 0.4;
  vec2 p = vec2(cos(a), sin(a)) * r;
  float n = fbm(p * 4.0 + u_time * 0.2);
  vec3 col = mix(u_colorB, u_colorC, n);
  col = mix(vec3(0.04, 0.05, 0.08), col, smoothstep(0.75, 0.05, r) * 0.82);
  col += u_colorA * smoothstep(0.28, 0.0, r) * 0.28;
  gl_FragColor = vec4(col, 1.0);
}`,

  /** Animated dot-grid halftone pattern */
  halftoneDots: `${SHARED_GLSL}
void main() {
  vec2 frag = gl_FragCoord.xy;
  float cell = 14.0;
  vec2 gv = fract(frag / cell) - 0.5;
  vec2 uv = frag / u_resolution.xy;
  float lum = 0.5 + 0.5 * sin(uv.x * 5.0 + u_time * 0.7) * cos(uv.y * 4.0 - u_time * 0.5);
  float dotMask = smoothstep(lum * 0.44, lum * 0.44 - 0.08, length(gv));
  vec3 bg = vec3(0.04, 0.05, 0.08);
  vec3 fg = mix(u_colorA, u_colorB, uv.x);
  gl_FragColor = vec4(mix(bg, fg, dotMask * 0.75), 1.0);
}`,

  /** Subtle analog film grain wash */
  filmGrain: `${SHARED_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float grain = hash21(gl_FragCoord.xy + fract(u_time) * 173.0) - 0.5;
  vec3 base = mix(vec3(0.06, 0.07, 0.1), u_colorB * 0.22, uv.y);
  base += u_colorA * smoothstep(0.65, 0.0, distance(uv, u_mouse)) * 0.16;
  gl_FragColor = vec4(base + grain * 0.08, 1.0);
}`,

  /** Ordered 4x4 threshold Bayer dither wave */
  ditherBayer: `${SHARED_GLSL}
float bayer4(vec2 p) {
  vec2 m = mod(floor(p), 4.0);
  float x = m.x + m.y * 4.0;
  if (x < 0.5) return 0.0 / 16.0;
  if (x < 1.5) return 8.0 / 16.0;
  if (x < 2.5) return 2.0 / 16.0;
  if (x < 3.5) return 10.0 / 16.0;
  if (x < 4.5) return 12.0 / 16.0;
  if (x < 5.5) return 4.0 / 16.0;
  if (x < 6.5) return 14.0 / 16.0;
  if (x < 7.5) return 6.0 / 16.0;
  if (x < 8.5) return 3.0 / 16.0;
  if (x < 9.5) return 11.0 / 16.0;
  if (x < 10.5) return 1.0 / 16.0;
  if (x < 11.5) return 9.0 / 16.0;
  if (x < 12.5) return 15.0 / 16.0;
  if (x < 13.5) return 7.0 / 16.0;
  if (x < 14.5) return 13.0 / 16.0;
  return 5.0 / 16.0;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float wave = 0.5 + 0.5 * sin(uv.x * 6.0 + u_time * 0.65) * cos(uv.y * 4.0 - u_time * 0.45);
  float d = step(bayer4(gl_FragCoord.xy / 3.0), wave * 0.85);
  vec3 col = mix(vec3(0.05, 0.06, 0.09), mix(u_colorA, u_colorC, uv.y) * 0.65, d);
  gl_FragColor = vec4(col, 1.0);
}`,

  /** Specular liquid chrome waves */
  liquidChrome: `${SHARED_GLSL}
void main() {
  vec2 uv = (gl_FragCoord.xy / u_resolution.xy) * 3.0 - 1.5;
  uv.x *= u_resolution.x / max(1.0, u_resolution.y);
  for (int i = 1; i < 5; i++) {
    float fi = float(i);
    uv.x += 0.35 / fi * sin(fi * uv.y + u_time * 0.65 + u_mouse.x * 2.0);
    uv.y += 0.35 / fi * cos(fi * uv.x + u_time * 0.55 + u_mouse.y * 2.0);
  }
  float sheen = abs(sin(uv.x + uv.y));
  vec3 col = mix(vec3(0.08, 0.09, 0.12), mix(vec3(0.86, 0.89, 0.94), u_colorA, 0.3), pow(sheen, 1.8));
  gl_FragColor = vec4(col * 0.72, 1.0);
}`,

  /** Smooth silk domain-warp plasma */
  silkPlasma: `${SHARED_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 q = vec2(fbm(uv * 2.8 + u_time * 0.14), fbm(uv * 2.8 + vec2(5.2, 1.3)));
  float f = fbm(uv * 3.2 + q * 1.8 + u_time * 0.1);
  vec3 col = mix(u_colorA, u_colorB, smoothstep(0.2, 0.8, f));
  col = mix(col, u_colorC, smoothstep(0.45, 0.95, q.x));
  gl_FragColor = vec4(col * 0.48 + vec3(0.04, 0.04, 0.07), 1.0);
}`,

  /** Shimmering underwater light caustics */
  lightCaustics: `${SHARED_GLSL}
void main() {
  vec2 uv = (gl_FragCoord.xy / u_resolution.xy) * 4.5;
  float t = u_time * 0.55;
  float v = sin(uv.x * 1.8 + t) + cos(uv.y * 1.6 - t * 0.8);
  v += sin((uv.x + uv.y) * 1.4 - t * 0.6);
  float c = pow(clamp(1.0 - abs(v) * 0.45, 0.0, 1.0), 4.0);
  vec3 col = vec3(0.02, 0.06, 0.11) + mix(u_colorA, u_colorB, 0.5) * c * 0.78;
  gl_FragColor = vec4(col, 1.0);
}`,

  /** Subtle parallel contour scan lines */
  scanLines: `${SHARED_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float warp = fbm(uv * 3.0 + u_time * 0.18) * 18.0;
  float lines = smoothstep(0.62, 0.95, sin((uv.y * 36.0 + warp) * 3.14159));
  vec3 col = mix(vec3(0.04, 0.05, 0.08), u_colorA * 0.55, lines * (0.4 + 0.6 * uv.x));
  gl_FragColor = vec4(col, 1.0);
}`,

  /** Tactile warm fibrous paper surface */
  paperFiber: `${SHARED_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float fibers = fbm(uv * vec2(12.0, 80.0)) * 0.04 + fbm(uv * 28.0) * 0.03;
  vec3 cream = vec3(0.95, 0.93, 0.89) - fibers;
  gl_FragColor = vec4(cream, 1.0);
}`,

  /** Rising warm ember glow gradient */
  emberGlow: `${SHARED_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float flame = fbm(vec2(uv.x * 4.0, uv.y * 3.5 - u_time * 0.85));
  float mask = smoothstep(0.88, 0.0, uv.y) * smoothstep(0.2, 0.82, flame + (1.0 - uv.y) * 0.45);
  vec3 col = vec3(0.06, 0.03, 0.02) + mix(vec3(0.9, 0.25, 0.05), vec3(1.0, 0.78, 0.22), mask) * mask * 0.85;
  gl_FragColor = vec4(col, 1.0);
}`,

  /** Blocky quantized pixel mosaic shimmer */
  pixelMosaic: `${SHARED_GLSL}
void main() {
  vec2 blocks = floor(gl_FragCoord.xy / 20.0);
  float n = fbm(blocks * 0.24 + u_time * 0.25);
  vec3 col = mix(u_colorB, u_colorC, n);
  col = mix(vec3(0.05, 0.06, 0.09), col, 0.45 + 0.35 * sin(n * 8.0 + u_time));
  gl_FragColor = vec4(col, 1.0);
}`,

  /** Quantized glyph-density field (procedural block-matrix lookalike, no font atlas needed) */
  asciiField: `${SHARED_GLSL}
void main() {
  vec2 cellCoord = gl_FragCoord.xy / 12.0;
  vec2 cellId = floor(cellCoord);
  vec2 gv = fract(cellCoord) - 0.5;
  float lum = fbm(cellId * 0.14 + u_time * 0.22);
  float bar = step(abs(gv.y), lum * 0.36) * step(abs(gv.x), 0.12 + lum * 0.26);
  float cross = step(abs(gv.x), 0.09) * step(abs(gv.y), 0.32) * step(0.55, lum);
  float m = clamp(bar + cross, 0.0, 1.0);
  vec3 col = mix(vec3(0.03, 0.05, 0.07), u_colorA * 0.78, m);
  gl_FragColor = vec4(col, 1.0);
}`,
} as const;

export type ShaderPresetName = keyof typeof shaderPresets;
