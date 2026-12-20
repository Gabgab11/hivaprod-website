import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineBasicMaterial,
  Sphere,
  Vector3,
} from 'three'
import { getScheme, lerpAmount } from './scheme'
import { damp, smoothPointer } from '../lib/pointer'
import { DAMP } from '../lib/motion'
import type { ResolvedTheme } from '../lib/theme'

type ArmatureProps = {
  morphRef: React.RefObject<number>
  paused: boolean
  theme: ResolvedTheme
}

const TAU = Math.PI * 2

/**
 * The drafting layer: hairline circles, corner brackets and a datum rule
 * that hold the assembly the way a technical drawing holds a part. Drawn as
 * real line segments rather than glowing sprites — the contrast between
 * precise 1px line work and the massed cubes is the whole idea.
 */
function buildArmature(): BufferGeometry {
  const points: number[] = []
  const line = (a: Vector3, b: Vector3) => {
    points.push(a.x, a.y, a.z, b.x, b.y, b.z)
  }

  // Two gauge circles on tilted planes, drawn as dashed arcs.
  const circles: Array<[number, number, number]> = [
    [3.02, 0.92, 0],
    [2.16, -0.58, 1.9],
  ]
  for (const [radius, tilt, phase] of circles) {
    const steps = 160
    const at = (k: number) => {
      const a = (k / steps) * TAU + phase
      return new Vector3(
        Math.cos(a) * radius,
        Math.sin(a) * radius * Math.cos(tilt),
        Math.sin(a) * radius * Math.sin(tilt),
      )
    }
    for (let k = 0; k < steps; k += 2) line(at(k), at(k + 1))
  }

  // Corner brackets around the outer frame.
  const H = 3.26
  const ARM = 0.52
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const corner = new Vector3(sx * H, sy * H, 0)
      line(corner, new Vector3(sx * (H - ARM), sy * H, 0))
      line(corner, new Vector3(sx * H, sy * (H - ARM), 0))
    }
  }

  // A datum rule through the middle, broken either side of the core.
  line(new Vector3(-4.1, 0, 0), new Vector3(-1.25, 0, 0))
  line(new Vector3(1.25, 0, 0), new Vector3(4.1, 0, 0))
  line(new Vector3(0, -4.1, 0), new Vector3(0, -1.25, 0))
  line(new Vector3(0, 1.25, 0), new Vector3(0, 4.1, 0))

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  geometry.boundingSphere = new Sphere(new Vector3(), 6)
  return geometry
}

export function Armature({ morphRef, paused, theme }: ArmatureProps) {
  const groupRef = useRef<Group>(null)
  const scheme = getScheme(theme)
  const target = useMemo(() => new Color(), [])

  const geometry = useMemo(buildArmature, [])
  const material = useMemo(
    () =>
      new LineBasicMaterial({
        color: scheme.signal.clone(),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    // Built once; theme changes are eased in useFrame instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((_, rawDelta) => {
    if (paused) return
    const delta = Math.min(rawDelta, 1 / 20)
    const morph = morphRef.current ?? 0

    // 1 while the lattice is holding the mark. The drafting layer steps back
    // then, so nothing competes with the logo.
    const markness = 1 - Math.min(Math.abs(morph - 1) / 0.45, 1)
    const away = Math.max(morph - 1, 0)

    target.copy(scheme.signal).lerp(scheme.accent, 0.35)
    material.color.lerp(target, lerpAmount(2.2, delta))
    material.opacity = damp(
      material.opacity,
      (theme === 'light' ? 0.3 : 0.42) * (1 - markness * 0.82) * (1 - away * 0.7),
      DAMP.slow,
      delta,
    )

    const group = groupRef.current
    if (!group) return
    // Counter-rotation against the assembly: the two layers shear past each
    // other, which is what makes the thing read as a mechanism.
    group.rotation.z -= delta * 0.035
    group.rotation.y = damp(group.rotation.y, smoothPointer.x * 0.22, 1.6, delta)
    group.rotation.x = damp(group.rotation.x, smoothPointer.y * -0.16, 1.6, delta)
    const scale = damp(group.scale.x, 1 - markness * 0.12 + away * 0.18, DAMP.morph, delta)
    group.scale.setScalar(scale)
  })

  return (
    <group ref={groupRef}>
      <lineSegments geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}
