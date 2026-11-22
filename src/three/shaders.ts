/** Small GLSL helpers shared by the scenes. */

export const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform vec2 uMouse;
  uniform float uBurst;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aSeed;
  varying float vAlpha;
  varying float vTint;

  void main() {
    vec3 p = position;
    // slow swirl
    float a = uTime * 0.03 * (0.4 + aSeed);
    float c = cos(a), s = sin(a);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p.y += sin(uTime * 0.4 + aSeed * 30.0) * 0.08;
    // burst outward after clicking the core
    p *= 1.0 + uBurst * (0.35 + aSeed * 0.5);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;

    // push away from cursor in screen space
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uMouse;
    float dist = length(d);
    float push = smoothstep(0.28, 0.0, dist) * 0.06;
    clip.xy += normalize(d + 1e-5) * push * clip.w;

    gl_Position = clip;
    gl_PointSize = uSize * aScale * uPixelRatio * (1.0 / -mv.z);
    vAlpha = smoothstep(40.0, 4.0, -mv.z) * (0.35 + 0.65 * fract(aSeed * 7.13 + uTime * 0.05 * aSeed));
    vTint = aSeed;
  }
`

export const particleFragment = /* glsl */ `
  varying float vAlpha;
  varying float vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float m = smoothstep(0.5, 0.0, d);
    vec3 blue = vec3(0.145, 0.388, 1.0);
    vec3 ice = vec3(0.545, 0.847, 1.0);
    vec3 col = mix(blue, ice, step(0.62, vTint));
    gl_FragColor = vec4(col, m * m * vAlpha);
  }
`

export const coreVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;

  // cheap 3D noise
  float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float noise(vec3 p) {
    vec3 i = floor(p); vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }

  void main() {
    float n = noise(position * 1.6 + uTime * 0.25);
    vNoise = n;
    vec3 p = position + normal * (n * 0.18 + uPulse * 0.25 * sin(uTime * 12.0 + n * 6.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

export const coreFragment = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;
  void main() {
    float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.4);
    vec3 deep = vec3(0.012, 0.03, 0.09);
    vec3 blue = vec3(0.145, 0.388, 1.0);
    vec3 ice = vec3(0.545, 0.847, 1.0);
    float bands = smoothstep(0.55, 0.6, fract(vNoise * 6.0 + uTime * 0.15));
    vec3 col = deep + blue * (fres * 1.4 + bands * 0.18) + ice * pow(fres, 3.0) * (0.8 + uPulse);
    gl_FragColor = vec4(col, 1.0);
  }
`

/** Radial glow texture drawn on a canvas (no external image needed). */
export function makeGlowTexture(inner = 'rgba(0,163,255,0.55)', outer = 'rgba(37,99,255,0)') {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, inner)
  g.addColorStop(0.35, 'rgba(37,99,255,0.18)')
  g.addColorStop(1, outer)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return c
}
