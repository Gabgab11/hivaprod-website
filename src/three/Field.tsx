import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  BufferAttribute,
  BufferGeometry,
  ShaderMaterial,
  Sphere,
  Vector2,
  Vector3,
} from 'three'
import { fieldFragmentShader, fieldVertexShader } from './shaders/field'
import { buildField } from './formations'
import { getScheme, lerpAmount, lerpColors } from './scheme'
import { damp, scroll, smoothPointer } from '../lib/pointer'
import { DAMP } from '../lib/motion'
import type { ResolvedTheme } from '../lib/theme'

type FieldProps = {
  count: number
  paused: boolean
  theme: ResolvedTheme
  /** Scroll-driven vertical parallax. Off for scenes that aren't the hero. */
  lift?: boolean
}

/** Atmospheric motes advected through a curl-noise flow field. */
export function Field({ count, paused, theme, lift = true }: FieldProps) {
  const dpr = useThree((state) => state.viewport.dpr)
  const scheme = getScheme(theme)

  const geometry = useMemo(() => {
    const { positions, seeds, scales, tints } = buildField(count)
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(positions, 3))
    geo.setAttribute('aSeed', new BufferAttribute(seeds, 3))
    geo.setAttribute('aScale', new BufferAttribute(scales, 1))
    geo.setAttribute('aTint', new BufferAttribute(tints, 1))
    geo.boundingSphere = new Sphere(new Vector3(0, 0, 0), 40)
    return geo
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: scheme.fieldSize },
      uAlpha: { value: 0 },
      uPixelRatio: { value: 1 },
      uSpread: { value: 2.6 },
      uScrollLift: { value: 0 },
      uPointer: { value: new Vector2(0, 0) },
      uColorBlue: { value: scheme.accent.clone() },
      uColorCyan: { value: scheme.signal.clone() },
      uColorAmber: { value: scheme.brand.clone() },
    }),
    // Built once; theme changes are eased in useFrame instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: fieldVertexShader,
        fragmentShader: fieldFragmentShader,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: scheme.fieldBlending,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uniforms],
  )

  // Additive light over a light ground clips to white, so the blend mode
  // itself is part of the theme.
  useEffect(() => {
    material.blending = scheme.fieldBlending
    material.needsUpdate = true
  }, [material, scheme.fieldBlending])

  useEffect(() => {
    uniforms.uPixelRatio.value = dpr
  }, [dpr, uniforms])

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
        [uniforms.uColorBlue, scheme.accent],
        [uniforms.uColorCyan, scheme.signal],
        [uniforms.uColorAmber, scheme.brand],
      ],
      tint,
    )
    uniforms.uAlpha.value = damp(uniforms.uAlpha.value, scheme.fieldAlpha, DAMP.slow, delta)
    uniforms.uSize.value = damp(uniforms.uSize.value, scheme.fieldSize, DAMP.slow, delta)

    uniforms.uPointer.value.set(smoothPointer.x, smoothPointer.y)
    // Scrolling drags the whole field downward — the parallax that sells depth.
    uniforms.uScrollLift.value = damp(
      uniforms.uScrollLift.value,
      lift ? -scroll.progress * 14 : 0,
      2,
      delta,
    )
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
