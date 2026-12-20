import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { Vector3 } from 'three'
import { damp, dampPointer, scroll, smoothPointer } from '../lib/pointer'
import { DAMP } from '../lib/motion'

type CameraRigProps = {
  /** Scroll distance, in viewport heights, the rig travels over. */
  travel?: number
  paused: boolean
}

/**
 * Owns the per-frame pointer damping for the whole scene (it runs first, at
 * a negative render priority) and converts scroll into a slow dolly.
 */
export function CameraRig({ travel = 2, paused }: CameraRigProps) {
  const camera = useThree((state) => state.camera)
  const lookAt = useRef(new Vector3(0, 0, 0))

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 20)
    dampPointer(delta, DAMP.pointer)
    if (paused) return

    const viewportProgress = Math.min(
      scroll.y / (window.innerHeight * travel || 1),
      1,
    )

    // Cursor parallax, strongest at rest and easing off as the page scrolls.
    const parallax = 1 - viewportProgress * 0.65
    const targetX = smoothPointer.x * 1.5 * parallax
    const targetY = smoothPointer.y * 0.95 * parallax
    const targetZ = 9.2 - viewportProgress * 3.4

    camera.position.x = damp(camera.position.x, targetX, DAMP.camera, delta)
    camera.position.y = damp(camera.position.y, targetY, DAMP.camera, delta)
    camera.position.z = damp(camera.position.z, targetZ, DAMP.camera, delta)

    // Drift the focus point so the dolly doesn't feel like a straight push-in.
    lookAt.current.y = damp(lookAt.current.y, viewportProgress * -0.9, DAMP.slow * 1.6, delta)
    camera.lookAt(lookAt.current)
  }, -1)

  return null
}
