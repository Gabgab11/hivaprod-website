import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Color } from 'three'
import { getScheme, lerpAmount } from './scheme'
import type { ResolvedTheme } from '../lib/theme'

/**
 * Eases the renderer's clear colour between themes so the canvas crossfades
 * with the rest of the page instead of snapping a frame ahead of it.
 */
export function SceneBackground({ theme }: { theme: ResolvedTheme }) {
  const gl = useThree((state) => state.gl)
  const scheme = getScheme(theme)
  const current = useMemo(() => new Color(), [])

  useEffect(() => {
    gl.getClearColor(current)
  }, [gl, current])

  useFrame((_, rawDelta) => {
    const target = scheme.clear
    if (current.equals(target)) return
    current.lerp(target, lerpAmount(2.2, Math.min(rawDelta, 0.1)))
    // Close enough that another frame of easing would not be visible.
    if (
      Math.abs(current.r - target.r) +
        Math.abs(current.g - target.g) +
        Math.abs(current.b - target.b) <
      0.004
    ) {
      current.copy(target)
    }
    gl.setClearColor(current, 1)
  })

  return null
}
