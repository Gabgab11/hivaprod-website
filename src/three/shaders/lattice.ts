import { simplex3d } from './noise'

/**
 * The lattice: a few thousand instanced cubes that morph between three
 * formations as the page scrolls —
 *   A  the Hivaprod mark (3x3 grid, six blocks and an amber core)
 *   B  a spherical shell, the "digital ecosystem"
 *   C  a dispersed constellation plane
 */
export const latticeVertexShader = /* glsl */ `
uniform float uTime;
uniform float uMorph;      // 0..2, walks A -> B -> C
uniform vec3  uPointer;
uniform float uScatter;

attribute vec3 aTargetA;
attribute vec3 aTargetB;
attribute vec3 aTargetC;
attribute vec3 aSeed;
attribute float aScale;

varying float vSeed;
varying float vRim;
varying float vAmber;
varying float vDepth;

${simplex3d}

void main() {
  float m = clamp(uMorph, 0.0, 2.0);
  vec3 target = m < 1.0
    ? mix(aTargetA, aTargetB, smoothstep(0.0, 1.0, m))
    : mix(aTargetB, aTargetC, smoothstep(0.0, 1.0, m - 1.0));

  // Each cube takes its own arc through the transition instead of a
  // straight line, so the morph reads as flight rather than a slide.
  float arc = sin(fract(m) * 3.14159265) * (0.5 + aSeed.x);
  target += curlNoise(aSeed * 3.0 + uTime * 0.05) * arc * 1.1;

  // Permanent low-amplitude breathing.
  target += curlNoise(aTargetB * 0.4 + uTime * 0.07) * uScatter;

  // Cursor repulsion, falling off with distance.
  vec3 away = target - uPointer;
  float proximity = 1.0 - smoothstep(0.0, 3.4, length(away));
  target += normalize(away + 1e-4) * proximity * 0.9;

  // Per-instance spin.
  float a = uTime * (0.25 + aSeed.y * 0.5) + aSeed.z * 6.2831;
  float s = sin(a), c = cos(a);
  mat3 spin = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);

  float scale = aScale * (1.0 + proximity * 0.7);
  vec3 local = spin * (position * scale);
  vec3 world = local + target;

  vec4 mvPosition = modelViewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  vec3 n = normalize(normalMatrix * (spin * normal));
  vRim = 1.0 - abs(n.z);
  vSeed = aSeed.x;
  // aSeed.w isn't available, so the amber core is flagged via scale.
  vAmber = step(1.35, aScale);
  vDepth = clamp((-mvPosition.z - 4.0) / 11.0, 0.0, 1.0);
}
`

export const latticeFragmentShader = /* glsl */ `
precision mediump float;

uniform vec3 uColorBlue;
uniform vec3 uColorCyan;
uniform vec3 uColorAmber;
uniform vec3 uRimColor;
uniform float uRim;
uniform float uOpacity;

varying float vSeed;
varying float vRim;
varying float vAmber;
varying float vDepth;

void main() {
  vec3 color = mix(uColorBlue * 0.55, uColorCyan, smoothstep(0.1, 0.9, vSeed));
  color += uRimColor * pow(vRim, 2.0) * uRim;
  color = mix(color, uColorAmber * 1.15, vAmber);

  // Distance haze: far cubes sink into the background.
  float alpha = uOpacity * mix(1.0, 0.08, vDepth);

  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`
