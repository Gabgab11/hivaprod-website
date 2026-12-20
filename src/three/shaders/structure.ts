/**
 * The closing structure: a building cluster that grows out of the ground.
 *
 * One displacement chunk is shared by the frame lines, the floor plates and
 * the joint nodes, so every pass raises on exactly the same curve. Nothing
 * geometric reads the per-vertex seed — if it did, the two ends of a column
 * would pull apart mid-build.
 */
const rise = /* glsl */ `
uniform float uTime;
uniform float uBuild;
uniform vec2  uPointer;

attribute float aLevel;
attribute float aSeed;

varying float vAppear;
varying float vLevel;
varying float vSeed;

vec3 rise(vec3 p) {
  float appear = smoothstep(aLevel - 0.18, aLevel + 0.02, uBuild);

  // Unformed vertices sit at grade and are drawn upward into place.
  p.y *= appear;
  p.xz *= mix(0.92, 1.0, appear);

  // A lean that scales with height — tall things move, short things do not.
  float h = p.y;
  p.x += sin(uTime * 0.32 + h * 0.5) * 0.022 * h + uPointer.x * 0.04 * h;
  p.z += cos(uTime * 0.27 + h * 0.42) * 0.018 * h - uPointer.y * 0.03 * h;

  vAppear = appear;
  vLevel = aLevel;
  vSeed = aSeed;
  return p;
}
`

/** A survey band that climbs the structure, lighting whatever it crosses. */
const band = /* glsl */ `
float surveyBand(float level, float time) {
  float sweep = fract(time * 0.085);
  return exp(-pow((level - sweep) * 9.0, 2.0));
}
`

export const structureVertexShader = /* glsl */ `
${rise}
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(rise(position), 1.0);
}
`

export const frameFragmentShader = /* glsl */ `
precision highp float;

uniform vec3  uColorLow;
uniform vec3  uColorHigh;
uniform vec3  uColorAccent;
uniform float uOpacity;
uniform float uTime;

varying float vAppear;
varying float vLevel;
varying float vSeed;

${band}

void main() {
  float lit = surveyBand(vLevel, uTime);
  vec3 color = mix(uColorLow, uColorHigh, smoothstep(0.0, 0.78, vLevel));
  color = mix(color, uColorAccent, lit * 0.9);

  float alpha = uOpacity * vAppear * (0.42 + vLevel * 0.5 + lit * 0.7);
  // A few members stay dimmer, so the frame does not read as a flat screen.
  alpha *= 0.72 + vSeed * 0.38;
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`

export const slabFragmentShader = /* glsl */ `
precision highp float;

uniform vec3  uColorLow;
uniform vec3  uColorHigh;
uniform vec3  uColorAccent;
uniform float uOpacity;
uniform float uTime;

varying float vAppear;
varying float vLevel;
varying float vSeed;

${band}

void main() {
  float lit = surveyBand(vLevel, uTime);
  vec3 color = mix(uColorLow, uColorHigh, smoothstep(0.0, 0.9, vLevel));
  color = mix(color, uColorAccent, lit * 0.5);
  // Plates are mass, not line work: they stay faint and let the frame lead.
  float alpha = uOpacity * vAppear * (0.07 + lit * 0.16);
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`

export const nodeVertexShader = /* glsl */ `
uniform float uPixelRatio;
uniform float uSize;
${rise}
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(rise(position), 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = uSize * uPixelRatio * (10.0 / max(-mvPosition.z, 0.001));
}
`

export const nodeFragmentShader = /* glsl */ `
precision highp float;

uniform vec3  uColorAccent;
uniform vec3  uColorHigh;
uniform float uOpacity;
uniform float uTime;

varying float vAppear;
varying float vLevel;
varying float vSeed;

${band}

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float lit = surveyBand(vLevel, uTime);
  // Only joints the band is crossing, plus a scattered few, carry the brand.
  float gate = clamp(lit + step(0.93, vSeed) * 0.55, 0.0, 1.0);
  float alpha = pow(smoothstep(0.5, 0.0, d), 2.0) * uOpacity * vAppear;
  alpha *= 0.12 + gate * 0.95;

  gl_FragColor = vec4(mix(uColorHigh, uColorAccent, gate), alpha);
  #include <colorspace_fragment>
}
`
