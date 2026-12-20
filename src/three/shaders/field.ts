import { simplex3d } from './noise'

/**
 * Atmospheric particle field. Positions are a pure function of
 * (seed, time) — advecting them through a curl field with no feedback
 * buffer means there is no state to drift, leak or resynchronise.
 */
export const fieldVertexShader = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
uniform vec2  uPointer;
uniform float uSpread;
uniform float uScrollLift;

attribute vec3 aSeed;
attribute float aScale;
attribute float aTint;

varying float vTint;
varying float vFade;

${simplex3d}

void main() {
  vec3 origin = position;

  float t = uTime * 0.06 + aSeed.x * 6.2831;
  vec3 flow = curlNoise(origin * 0.17 + vec3(0.0, t, 0.0));
  vec3 drift = flow * uSpread * (0.4 + aSeed.y * 0.6);

  vec3 p = origin + drift;

  // Parallax: distant motes move less than near ones.
  float depth = clamp((p.z + 18.0) / 36.0, 0.0, 1.0);
  p.x += uPointer.x * mix(0.3, 2.6, depth);
  p.y += uPointer.y * mix(0.2, 1.8, depth);
  p.y += uScrollLift * mix(0.4, 2.2, depth);

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float twinkle = 0.65 + 0.35 * sin(uTime * 1.1 + aSeed.z * 12.0);
  gl_PointSize = uSize * uPixelRatio * aScale * twinkle * (14.0 / -mvPosition.z);

  vTint = aTint;
  // Fade the field out at the edges of the volume so it has no visible wall.
  vFade = twinkle * smoothstep(26.0, 8.0, length(p.xy)) * depth;
}
`

export const fieldFragmentShader = /* glsl */ `
precision mediump float;

uniform vec3 uColorBlue;
uniform vec3 uColorCyan;
uniform vec3 uColorAmber;
uniform float uAlpha;

varying float vTint;
varying float vFade;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  // Soft core + wide halo, so additive blending reads as glow not dots.
  float core = smoothstep(0.5, 0.0, d);
  float alpha = pow(core, 2.4) * vFade * uAlpha;

  vec3 color = mix(uColorBlue, uColorCyan, smoothstep(0.0, 0.7, vTint));
  color = mix(color, uColorAmber, smoothstep(0.88, 1.0, vTint));

  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`
