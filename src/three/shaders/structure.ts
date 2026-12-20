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
varying vec3  vPos;

/**
 * Raise a vertex into place. Nothing here bends the frame: a per-vertex
 * sway displaces the two ends of a column by different amounts, which turns
 * a building into a banana. The site moves by what is lit and by what the
 * cranes do, never by the structure flexing.
 */
vec3 rise(vec3 p) {
  float appear = smoothstep(aLevel - 0.18, aLevel + 0.02, uBuild);

  // Unformed vertices sit at grade and are drawn upward into place.
  p.y *= appear;
  p.xz *= mix(0.94, 1.0, appear);

  vAppear = appear;
  vLevel = aLevel;
  vSeed = aSeed;
  vPos = p;
  return p;
}
`

/**
 * What moves: a survey band climbing the structures, a setting-out line
 * crossing the site, and storeys that come on and go off as work reaches
 * them. All of it is light travelling over rigid geometry.
 */
const band = /* glsl */ `
float surveyBand(float level, float time) {
  float sweep = fract(time * 0.055);
  return exp(-pow((level - sweep) * 13.0, 2.0));
}

float siteScan(float x, float time) {
  float sweep = (fract(time * 0.035) * 2.0 - 1.0) * 30.0;
  return exp(-pow((x - sweep) * 0.1, 2.0));
}

/** Storeys switching on and off, on their own clock per floor. */
float storeyLight(float level, float seed, float time) {
  float storey = floor(level * 46.0);
  float tick = floor(time * 0.45);
  float n = fract(sin(storey * 12.9898 + tick * 78.233) * 43758.5453);
  float fade = smoothstep(0.0, 0.45, fract(time * 0.45));
  return step(0.88, n) * fade * (0.5 + seed * 0.5);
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
varying vec3  vPos;

${band}

void main() {
  float lit = surveyBand(vLevel, uTime);
  float scan = siteScan(vPos.x, uTime);
  float storey = storeyLight(vLevel, vSeed, uTime);

  vec3 color = mix(uColorLow, uColorHigh, smoothstep(0.0, 0.78, vLevel));
  color = mix(color, uColorAccent, clamp(lit * 0.7 + storey * 0.8, 0.0, 1.0));

  float alpha = uOpacity * vAppear * (0.34 + vLevel * 0.42 + lit * 0.6 + storey * 0.8);
  alpha *= 0.8 + scan * 0.55;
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
varying vec3  vPos;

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
varying vec3  vPos;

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
