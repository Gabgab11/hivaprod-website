import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { PlaneGeometry, ShaderMaterial, Vector2 } from 'three'
import { monolithFragmentShader, monolithVertexShader } from './shaders/monolith'
import { getScheme, lerpAmount, lerpColors } from './scheme'
import { damp, smoothPointer } from '../lib/pointer'
import { DAMP } from '../lib/motion'
import type { DeviceProfile } from '../lib/useDeviceTier'
import type { ResolvedTheme } from '../lib/theme'

const STEPS: Record<DeviceProfile['tier'], number> = { high: 84, mid: 56, low: 34 }

type MonolithProps = {
  tier: DeviceProfile['tier']
  morphRef: React.RefObject<number>
  paused: boolean
  theme: ResolvedTheme
}

/**
 * One quad, one distance field. Cost scales with the quad's screen area, not
 * with scene complexity, so the detail is free where a particle system would
 * have charged per sprite.
 */
export function Monolith({ tier, morphRef, paused, theme }: MonolithProps) {
  const scheme = getScheme(theme)
  const spin = useRef(0)

  const geometry = useMemo(() => new PlaneGeometry(8.2, 8.2), [])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uPointer: { value: new Vector2(0, 0) },
      uSpin: { value: 0 },
      uOpacity: { value: 0 },
      uRimAmount: { value: scheme.objectRim },
      uVibrance: { value: scheme.objectVibrance },
      uDeep: { value: scheme.deep.clone() },
      uAccent: { value: scheme.accent.clone() },
      uSignal: { value: scheme.signal.clone() },
      uBrand: { value: scheme.brand.clone() },
      uRim: { value: scheme.rim.clone() },
    }),
    // Built once; theme changes are eased in useFrame instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: monolithVertexShader,
        fragmentShader: monolithFragmentShader(STEPS[tier]),
        uniforms,
        transparent: true,
        depthWrite: false,
      }),
    [tier, uniforms],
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
    uniforms.uTime.value += delta

    const tint = lerpAmount(2.2, delta)
    lerpColors(
      [
        [uniforms.uDeep, scheme.deep],
        [uniforms.uAccent, scheme.accent],
        [uniforms.uSignal, scheme.signal],
        [uniforms.uBrand, scheme.brand],
        [uniforms.uRim, scheme.rim],
      ],
      tint,
    )

    uniforms.uOpacity.value = damp(uniforms.uOpacity.value, scheme.objectOpacity, DAMP.slow, delta)
    uniforms.uRimAmount.value = damp(uniforms.uRimAmount.value, scheme.objectRim, DAMP.slow, delta)
    uniforms.uVibrance.value = damp(uniforms.uVibrance.value, scheme.objectVibrance, DAMP.slow, delta)
    const morph = morphRef.current ?? 0
    uniforms.uMorph.value = damp(uniforms.uMorph.value, morph, DAMP.morph, delta)

    // The block turns freely, but settles square to camera while it is
    // holding the mark — an oblique logo is not a logo.
    const markness = 1 - Math.min(Math.abs(morph - 1) / 0.45, 1)
    if (markness > 0.01) {
      spin.current = damp(spin.current, 0, 1.4 + markness * 4, delta)
    } else {
      spin.current += delta * 0.11
      spin.current = ((spin.current + Math.PI) % (Math.PI * 2)) - Math.PI
    }
    uniforms.uSpin.value = spin.current
    uniforms.uPointer.value.set(
      damp(uniforms.uPointer.value.x, smoothPointer.x, DAMP.camera, delta),
      damp(uniforms.uPointer.value.y, smoothPointer.y, DAMP.camera, delta),
    )
  })

  return <mesh geometry={geometry} material={material} frustumCulled={false} />
}
