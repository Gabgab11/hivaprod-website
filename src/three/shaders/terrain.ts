import { simplex3d } from './noise'

/**
 * The closing structure: a wireframe lattice that rolls toward the camera
 * and lifts under the cursor. Shared by the line pass and the node pass.
 */
const displacement = /* glsl */ `
uniform float uTime;
uniform float uAmplitude;
uniform vec2  uPointer;
uniform float uScroll;

varying float vHeight;
varying float vDistance;

${simplex3d}

vec3 displace(vec3 p) {
  // The whole field travels toward the viewer; scroll speeds it up.
  float travel = uTime * 0.28 + uScroll * 6.0;
  vec3 q = vec3(p.x * 0.22, p.y * 0.22 + travel, 0.0);

  float h = fbm(q, 4, 2.1, 0.5) * uAmplitude;

  // A soft crest follows the cursor across the plane.
  vec2 cursor = uPointer * vec2(9.0, 7.0);
  float pull = exp(-dot(p.xy - cursor, p.xy - cursor) * 0.012);
  h += pull * 2.4;

  vHeight = h;
  vDistance = clamp(length(p.xy) / 18.0, 0.0, 1.0);

  return vec3(p.x, p.y, h);
}
`

export const terrainVertexShader = /* glsl */ `
${displacement}
void main() {
  vec3 displaced = displace(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`

export const terrainFragmentShader = /* glsl */ `
precision mediump float;

uniform vec3 uColorLow;
uniform vec3 uColorHigh;
uniform vec3 uColorAccent;
uniform float uOpacity;

varying float vHeight;
varying float vDistance;

void main() {
  float lift = clamp(vHeight * 0.5 + 0.5, 0.0, 1.0);
  vec3 color = mix(uColorLow, uColorHigh, smoothstep(0.35, 0.95, lift));
  color = mix(color, uColorAccent, smoothstep(0.82, 1.0, lift) * 0.8);

  // Fade into the void at the edges rather than ending on a hard rectangle.
  float alpha = uOpacity * (1.0 - smoothstep(0.30, 0.85, vDistance)) * (0.2 + lift * 0.8);
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`

export const nodeVertexShader = /* glsl */ `
uniform float uPixelRatio;
uniform float uSize;
${displacement}
void main() {
  vec3 displaced = displace(position);
  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = uSize * uPixelRatio * (10.0 / max(-mvPosition.z, 0.001));
}
`

export const nodeFragmentShader = /* glsl */ `
precision mediump float;

uniform vec3 uColorAccent;
uniform vec3 uColorHigh;
uniform float uOpacity;

varying float vHeight;
varying float vDistance;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float lift = clamp(vHeight * 0.5 + 0.5, 0.0, 1.0);
  // Only the peaks light up, which keeps the accent rare and expensive-looking.
  float gate = smoothstep(0.74, 0.97, lift);
  float alpha = pow(smoothstep(0.5, 0.0, d), 2.0) * gate * uOpacity;
  alpha *= 1.0 - smoothstep(0.28, 0.8, vDistance);

  gl_FragColor = vec4(mix(uColorHigh, uColorAccent, gate), alpha);
  #include <colorspace_fragment>
}
`
