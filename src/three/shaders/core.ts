import { simplex3d } from './noise'

/**
 * The hero core: an icosahedron displaced by fbm into a slowly churning
 * molten form. Normals are recomputed analytically from the displaced
 * surface so the lighting actually follows the deformation.
 */
export const coreVertexShader = /* glsl */ `
uniform float uTime;
uniform float uAmplitude;
uniform float uFrequency;
uniform float uPointerPush;
uniform vec3  uPointer;
uniform float uMorph;

varying vec3 vWorldNormal;
varying vec3 vViewPosition;
varying vec3 vLocalPosition;
varying float vDisplacement;

${simplex3d}

/* Signed displacement of the unit-sphere point p (a unit direction). */
float surface(vec3 p) {
  vec3 q = p * uFrequency;
  float flow = uTime * 0.16;

  // Two counter-drifting octaves keep the motion from looking like a loop.
  float base = fbm(q + vec3(0.0, flow, 0.0), 4, 2.0, 0.5);
  float detail = fbm(q * 2.6 - vec3(flow * 0.7, 0.0, flow * 0.3), 3, 2.1, 0.45);

  // Ridged component: gives the form hard creases instead of soft blobs.
  float ridge = 1.0 - abs(snoise(q * 1.35 + vec3(flow * 0.5)));
  ridge = ridge * ridge;

  float shape = base * 0.65 + detail * 0.22 + (ridge - 0.5) * 0.42 * uMorph;

  // Cursor acts like a magnet pulling the surface toward the viewer.
  float pull = pow(max(dot(normalize(p), normalize(uPointer)), 0.0), 3.0);
  shape += pull * uPointerPush;

  return shape * uAmplitude;
}

void main() {
  vec3 dir = normalize(position);
  float radius = length(position);

  float disp = surface(dir);
  vec3 displaced = dir * (radius + disp);

  // Rebuild the normal from two neighbours on the tangent plane.
  vec3 tangent = normalize(cross(dir, abs(dir.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 bitangent = normalize(cross(dir, tangent));
  float eps = 0.035;

  vec3 na = normalize(dir + tangent * eps);
  vec3 nb = normalize(dir + bitangent * eps);
  vec3 pa = na * (radius + surface(na));
  vec3 pb = nb * (radius + surface(nb));

  vec3 newNormal = normalize(cross(pa - displaced, pb - displaced));
  // Keep the recomputed normal facing outward.
  if (dot(newNormal, dir) < 0.0) newNormal = -newNormal;

  vDisplacement = disp;
  vLocalPosition = displaced;
  vWorldNormal = normalize(normalMatrix * newNormal);

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  vViewPosition = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`

export const coreFragmentShader = /* glsl */ `
precision highp float;

uniform float uTime;
uniform vec3  uColorDeep;
uniform vec3  uColorBlue;
uniform vec3  uColorCyan;
uniform vec3  uColorAmber;
uniform float uAmplitude;
uniform float uEnergy;
uniform float uRim;

varying vec3 vWorldNormal;
varying vec3 vViewPosition;
varying vec3 vLocalPosition;
varying float vDisplacement;

${simplex3d}

void main() {
  vec3 normal = normalize(vWorldNormal);
  vec3 viewDir = normalize(vViewPosition);

  // Two-light cinematic key/fill, both offset from the camera.
  vec3 keyDir  = normalize(vec3(-0.6, 0.85, 0.55));
  vec3 fillDir = normalize(vec3(0.9, -0.25, 0.4));

  float key  = max(dot(normal, keyDir), 0.0);
  float fill = max(dot(normal, fillDir), 0.0);

  // Anisotropic-ish specular: tight on the key, broad on the fill.
  vec3 halfKey = normalize(keyDir + viewDir);
  float specKey = pow(max(dot(normal, halfKey), 0.0), 86.0);
  vec3 halfFill = normalize(fillDir + viewDir);
  float specFill = pow(max(dot(normal, halfFill), 0.0), 18.0);

  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.2);

  // Height ramp: crests read cyan, troughs stay near black.
  float height = clamp(vDisplacement / max(uAmplitude, 0.0001) * 0.5 + 0.5, 0.0, 1.0);

  vec3 color = uColorDeep;
  color = mix(color, uColorBlue, smoothstep(0.30, 0.78, height) * 0.85);
  color = mix(color, uColorCyan, smoothstep(0.62, 1.0, height) * 0.55);

  color += uColorBlue * key * 0.30;
  color += uColorCyan * fill * 0.12;

  // Energy veins travelling through the surface along the noise isolines.
  float veinField = fbm(vLocalPosition * 2.1 + vec3(0.0, uTime * 0.35, 0.0), 3, 2.0, 0.5);
  float vein = smoothstep(0.93, 1.0, 1.0 - abs(veinField));
  color += mix(uColorCyan, uColorAmber, smoothstep(0.2, 0.9, height)) * vein * 2.0 * uEnergy;

  // Rim light carries the brand amber at grazing angles.
  color += mix(uColorCyan, uColorAmber, 0.3) * fresnel * uRim;

  color += vec3(1.0) * specKey * 0.55;
  color += uColorBlue * specFill * 0.35;

  // Gentle filmic shoulder so the bloom pass has something to grab.
  color = color / (color + vec3(0.72));
  color = pow(color, vec3(0.88));

  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`
