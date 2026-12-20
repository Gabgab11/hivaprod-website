import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  ShaderMaterial,
  Sphere,
  Vector2,
  Vector3,
} from 'three'
import { fieldFragmentShader, fieldVertexShader } from './shaders/field'
import { buildField } from './formations'
import { palette } from './palette'
import { damp, scroll, smoothPointer } from '../lib/pointer'

type FieldProps = {
  count: number
  paused: boolean
  /** Scroll-driven vertical parallax. Off for scenes that aren't the hero. */
  lift?: boolean
}

/** Atmospheric motes advected through a curl-noise flow field. */
export function Field({ count, paused, lift = true }: FieldProps) {
  const dpr = useThree((state) => state.viewport.dpr)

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
      uSize: { value: 21 },
      uPixelRatio: { value: 1 },
      uSpread: { value: 2.6 },
      uScrollLift: { value: 0 },
      uPointer: { value: new Vector2(0, 0) },
      uColorBlue: { value: palette.blue.clone() },
      uColorCyan: { value: palette.cyan.clone() },
      uColorAmber: { value: palette.amber.clone() },
    }),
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
        blending: AdditiveBlending,
      }),
    [uniforms],
  )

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
