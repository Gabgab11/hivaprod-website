/**
 * The hero object: a raymarched block of lattice material.
 *
 * Not a particle system. The whole thing is one signed-distance field —
 * a triply-periodic gyroid surface clipped by a container — rendered on a
 * single quad. On scroll the container morphs from a slab into the Hivaprod
 * mark, so the logo appears to be machined out of the material rather than
 * spelled out by a crowd of sprites.
 */

export const monolithVertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export function monolithFragmentShader(steps: number): string {
  return /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uMorph;      // 0 slab, 1 mark, 2 dissolved
uniform vec2  uPointer;
uniform float uSpin;
uniform float uOpacity;
uniform float uRimAmount;
uniform float uVibrance;
uniform vec3  uDeep;
uniform vec3  uAccent;
uniform vec3  uSignal;
uniform vec3  uBrand;
uniform vec3  uRim;

varying vec2 vUv;

#define STEPS ${steps}

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

/** The Hivaprod mark as a solid: two uprights of three cells, plus a core. */
float sdMark(vec3 p) {
  float d = sdBox(p, vec3(0.58, 0.58, 0.46));
  for (int i = 0; i < 3; i++) {
    float y = (float(i) - 1.0) * 1.32;
    d = min(d, sdBox(p - vec3(-1.32, y, 0.0), vec3(0.54, 0.54, 0.44)));
    d = min(d, sdBox(p - vec3( 1.32, y, 0.0), vec3(0.54, 0.54, 0.44)));
  }
  return d;
}

/** A gyroid shell: the infill pattern of something that was engineered. */
float sdLattice(vec3 p, float scale, float thickness) {
  vec3 q = p * scale;
  return (abs(dot(sin(q), cos(q.yzx))) - thickness) / scale;
}

vec3 warp(vec3 p) {
  p.xz *= rot(uSpin + uPointer.x * 0.42);
  p.yz *= rot(-0.24 + uPointer.y * 0.26);
  return p;
}

// The object is modelled at a comfortable size and then shrunk, so the
// lattice pitch can be tuned independently of how much screen it takes.
#define SHRINK 1.55

float map(vec3 p) {
  vec3 q = warp(p) * SHRINK;

  float t = clamp(uMorph, 0.0, 1.0);
  float away = clamp(uMorph - 1.0, 0.0, 1.0);

  float slab = sdBox(q, vec3(2.0, 1.78, 1.12)) - 0.26;
  float shape = mix(slab, sdMark(q), t);
  // On the way out the container opens up and the shell thins to nothing.
  shape -= away * 2.4;

  float scale = mix(3.3, 4.7, t);
  float thickness = mix(0.34, 0.25, t) * (1.0 - away * 0.95);

  return max(shape, sdLattice(q, scale, thickness)) / SHRINK;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0022, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)
  ));
}

void main() {
  vec3 ro = vec3(0.0, 0.0, 6.4);
  vec3 rd = normalize(vec3((vUv - 0.5) * 3.9, -4.9));

  float travelled = 0.0;
  float dist = 1.0;
  int used = STEPS;

  for (int i = 0; i < STEPS; i++) {
    vec3 p = ro + rd * travelled;
    dist = map(p);
    if (dist < 0.0016 * travelled + 0.0012) { used = i; break; }
    travelled += dist * 0.86;
    if (travelled > 13.0) { used = i; break; }
  }

  if (dist > 0.0024 * travelled + 0.002 || travelled > 13.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 p = ro + rd * travelled;
  vec3 n = normalAt(p);
  vec3 q = warp(p) * SHRINK;

  vec3 key = normalize(vec3(0.55, 0.92, 0.78));
  vec3 fill = normalize(vec3(-0.78, -0.2, 0.42));
  float lambert = max(dot(n, key), 0.0);
  float bounce = max(dot(n, fill), 0.0) * 0.4;
  float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);

  // Cheap ambient occlusion: deep pockets take more steps to reach.
  float ao = 1.0 - float(used) / float(STEPS);
  ao = 0.42 + 0.58 * ao;

  // A steep key keeps most of the body dark and lets the lit edges carry it.
  vec3 color = mix(uDeep, uAccent, pow(lambert, 1.6) * 0.82 + bounce * 0.7);
  // Where the key really catches, the blue runs up into the signal cyan, so
  // the body has a colour range instead of one flat tint.
  color = mix(color, uSignal, pow(lambert, 4.5) * 0.5);
  // Mass below the centreline sinks away, so the block has a top and a bottom.
  float height = clamp(q.y * 0.26 + 0.5, 0.0, 1.0);
  color = mix(color * 0.52, color, 0.35 + height * 0.65);
  color = mix(color, uSignal, fresnel * uRimAmount * 0.85);
  float spec = pow(max(dot(reflect(-key, n), -rd), 0.0), 48.0);
  color += uRim * spec * 0.26;

  // The amber core sits inside the material, not on it.
  float core = 1.0 - smoothstep(0.26, 0.95, length(q));
  color = mix(color, uBrand, core * 0.55);

  color *= ao;

  // Far cells read as depth rather than as more surface.
  float depth = smoothstep(11.0, 6.2, travelled);
  color *= 0.72 + depth * 0.28;

  // Saturation lift, last: shading a thin shell washes colour out, and a
  // pale theme washes it out twice.
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = max(mix(vec3(luma), color, uVibrance), 0.0);

  float alpha = uOpacity * (0.82 + fresnel * 0.5) * (0.62 + depth * 0.38);
  alpha *= smoothstep(13.0, 9.5, travelled);
  // Never let the quad's own edge become a visible cut.
  alpha *= 1.0 - smoothstep(0.42, 0.5, length(vUv - 0.5));

  gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
  #include <colorspace_fragment>
}
`
}
