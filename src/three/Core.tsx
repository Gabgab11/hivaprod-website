import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BackSide,
  IcosahedronGeometry,
  Mesh,
  ShaderMaterial,
  Vector3,
} from 'three'
import { coreFragmentShader, coreVertexShader } from './shaders/core'
import { palette } from './palette'
import { damp, smoothPointer } from '../lib/pointer'
import type { Tier } from '../lib/useDeviceTier'

/** The vertex shader is the expensive part, so detail scales with the tier. */
const DETAIL: Record<Tier, number> = { high: 28, mid: 18, low: 12 }

const atmosphereVertex = /* glsl */ `
varying vec3 vNormalView;
varying vec3 vViewDir;
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
}
`

const atmosphereFragment = /* glsl */ `
precision mediump float;
uniform vec3 uInner;
uniform vec3 uOuter;
uniform float uStrength;
varying vec3 vNormalView;
varying vec3 vViewDir;
void main() {
  float rim = pow(1.0 - abs(dot(normalize(vNormalView), normalize(vViewDir))), 2.6);
  vec3 color = mix(uInner, uOuter, rim);
  gl_FragColor = vec4(color, rim * uStrength);
  #include <colorspace_fragment>
}
`

type CoreProps = {
  tier: Tier
  /** 0 at the top of the page, 2 once the lattice has fully dispersed. */
  morphRef: React.RefObject<number>
  paused: boolean
}

export function Core({ tier, morphRef, paused }: CoreProps) {
  const meshRef = useRef<Mesh>(null)
  const haloRef = useRef<Mesh>(null)
  const pointerTarget = useRef(new Vector3(0, 0, 1))

  const geometry = useMemo(() => new IcosahedronGeometry(1.15, DETAIL[tier]), [tier])
  const haloGeometry = useMemo(() => new IcosahedronGeometry(1.95, 5), [])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 0.0 },
      uFrequency: { value: 0.95 },
      uPointerPush: { value: 0.0 },
      uPointer: { value: new Vector3(0, 0, 1) },
      uMorph: { value: 1 },
      uEnergy: { value: 0 },
      uColorDeep: { value: palette.navy.clone().multiplyScalar(0.55) },
      uColorBlue: { value: palette.blue.clone() },
      uColorCyan: { value: palette.cyan.clone() },
      uColorAmber: { value: palette.amber.clone() },
    }),
    [],
  )

  const haloUniforms = useMemo(
    () => ({
      uInner: { value: palette.blue.clone().multiplyScalar(0.25) },
      uOuter: { value: palette.cyan.clone() },
      uStrength: { value: 0 },
    }),
    [],
  )

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: coreVertexShader,
        fragmentShader: coreFragmentShader,
        uniforms,
      }),
    [uniforms],
  )

  const haloMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        uniforms: haloUniforms,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: BackSide,
      }),
    [haloUniforms],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      haloGeometry.dispose()
      material.dispose()
      haloMaterial.dispose()
    },
    [geometry, haloGeometry, material, haloMaterial],
  )

  useFrame((_, rawDelta) => {
    if (paused) return
    const delta = Math.min(rawDelta, 1 / 20)
    uniforms.uTime.value += delta

    // Entrance: the surface swells into life over the first second.
    uniforms.uAmplitude.value = damp(uniforms.uAmplitude.value, 0.4, 1.6, delta)
    uniforms.uEnergy.value = damp(uniforms.uEnergy.value, 0.5, 1.1, delta)
    pointerTarget.current.set(smoothPointer.x, smoothPointer.y, 0.85).normalize()
    uniforms.uPointer.value.copy(pointerTarget.current)
    uniforms.uPointerPush.value = damp(uniforms.uPointerPush.value, 0.22, 3, delta)

    const morph = morphRef.current ?? 0
    const markness = 1 - Math.min(Math.abs(morph - 1) / 0.5, 1)
    // The halo is a hard disc at small scale, so it fades out on the mark.
    haloUniforms.uStrength.value = damp(
      haloUniforms.uStrength.value,
      0.4 * (1 - markness),
      2.4,
      delta,
    )

    // Creases sharpen as the lattice collapses onto the mark.
    uniforms.uMorph.value = damp(uniforms.uMorph.value, markness, 3, delta)

    const mesh = meshRef.current
    if (mesh) {
      mesh.rotation.y += delta * 0.085
      mesh.rotation.x = damp(mesh.rotation.x, smoothPointer.y * 0.22, 2.4, delta)
      mesh.rotation.z = damp(mesh.rotation.z, smoothPointer.x * -0.12, 2.4, delta)
      // Shrink into the mark's amber core, then fade out entirely as the
      // lattice disperses.
      const disperse = Math.min(Math.max((morph - 1.35) / 0.65, 0), 1)
      const target = (1 - markness * 0.66) * (1 - disperse)
      const s = damp(mesh.scale.x, target, 3.5, delta)
      mesh.scale.setScalar(s)
      haloRef.current?.scale.setScalar(s)
    }
  })

  return (
    <group>
      <mesh ref={meshRef} geometry={geometry} material={material} />
      <mesh ref={haloRef} geometry={haloGeometry} material={haloMaterial} />
    </group>
  )
}
