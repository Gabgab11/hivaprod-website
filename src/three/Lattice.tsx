import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BoxGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  ShaderMaterial,
  Sphere,
  Vector3,
} from 'three'
import { latticeFragmentShader, latticeVertexShader } from './shaders/lattice'
import { buildFormations } from './formations'
import { getScheme, lerpAmount, lerpColors } from './scheme'
import { damp, smoothPointer } from '../lib/pointer'
import { DAMP } from '../lib/motion'
import type { ResolvedTheme } from '../lib/theme'

type LatticeProps = {
  count: number
  morphRef: React.RefObject<number>
  paused: boolean
  theme: ResolvedTheme
}

/**
 * Instanced cubes that travel between three formations. Rendered from a
 * plain mesh backed by an InstancedBufferGeometry rather than an
 * InstancedMesh: every transform is computed in the vertex shader, so a
 * per-instance matrix would be dead weight uploaded each frame.
 */
export function Lattice({ count, morphRef, paused, theme }: LatticeProps) {
  const groupRef = useRef<Group>(null)
  const pointerWorld = useRef(new Vector3())
  const scheme = getScheme(theme)

  const { geometry, boxGeometry } = useMemo(() => {
    const { mark, shell, constellation, seeds, scales } = buildFormations(count)
    const box = new BoxGeometry(0.125, 0.125, 0.125)
    const geo = new InstancedBufferGeometry()

    geo.index = box.index
    geo.setAttribute('position', box.attributes.position)
    geo.setAttribute('normal', box.attributes.normal)
    geo.instanceCount = count

    // Order is the scroll order: shell at rest, then the mark, then dispersal.
    geo.setAttribute('aTargetA', new InstancedBufferAttribute(shell, 3))
    geo.setAttribute('aTargetB', new InstancedBufferAttribute(mark, 3))
    geo.setAttribute('aTargetC', new InstancedBufferAttribute(constellation, 3))
    geo.setAttribute('aSeed', new InstancedBufferAttribute(seeds, 3))
    geo.setAttribute('aScale', new InstancedBufferAttribute(scales, 1))

    // Positions are shader-driven, so an automatic bounds pass would be wrong.
    geo.boundingSphere = new Sphere(new Vector3(0, 0, 0), 24)

    return { geometry: geo, boxGeometry: box }
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uScatter: { value: 0.12 },
      uOpacity: { value: 0 },
      uRim: { value: 0 },
      uPointer: { value: new Vector3(0, 0, 0) },
      uColorBlue: { value: scheme.accent.clone() },
      uColorCyan: { value: scheme.signal.clone() },
      uColorAmber: { value: scheme.brand.clone() },
      uRimColor: { value: scheme.rim.clone() },
    }),
    // Built once; theme changes are eased in useFrame instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: latticeVertexShader,
        fragmentShader: latticeFragmentShader,
        uniforms,
        transparent: true,
        depthWrite: false,
      }),
    [uniforms],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      boxGeometry.dispose()
      material.dispose()
    },
    [geometry, boxGeometry, material],
  )

  useFrame((_, rawDelta) => {
    if (paused) return
    const delta = Math.min(rawDelta, 1 / 20)
    uniforms.uTime.value += delta

    const tint = lerpAmount(2.2, delta)
    lerpColors(
      [
        [uniforms.uColorBlue, scheme.accent],
        [uniforms.uColorCyan, scheme.signal],
        [uniforms.uColorAmber, scheme.brand],
        [uniforms.uRimColor, scheme.rim],
      ],
      tint,
    )

    uniforms.uOpacity.value = damp(uniforms.uOpacity.value, scheme.latticeOpacity, DAMP.slow, delta)
    uniforms.uRim.value = damp(uniforms.uRim.value, scheme.latticeRim, DAMP.slow, delta)

    const morph = morphRef.current ?? 0
    uniforms.uMorph.value = damp(uniforms.uMorph.value, morph, DAMP.morph, delta)

    // 1 while the lattice is holding the Hivaprod mark, 0 away from it.
    const markness = 1 - Math.min(Math.abs(morph - 1) / 0.45, 1)
    uniforms.uScatter.value = damp(uniforms.uScatter.value, 0.12 - markness * 0.1, DAMP.morph, delta)

    // Project the cursor onto the plane the lattice occupies.
    pointerWorld.current.set(smoothPointer.x * 5.2, smoothPointer.y * 3.2, 1.4)
    uniforms.uPointer.value.lerp(pointerWorld.current, 0.12)

    const group = groupRef.current
    if (group) {
      if (markness > 0.01) {
        // Settle square to camera so the mark is actually legible.
        group.rotation.y = damp(group.rotation.y, 0, 1.5 + markness * 4, delta)
      } else {
        group.rotation.y += delta * 0.05
        // Wrap so the next settle takes the short way round.
        group.rotation.y =
          ((group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI
      }
      group.rotation.x = damp(
        group.rotation.x,
        smoothPointer.y * -0.18 * (1 - markness),
        2,
        delta,
      )
    }
  })

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}
