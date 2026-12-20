/**
 * A module-level pointer + scroll store.
 *
 * Mouse and scroll drive the WebGL scenes every frame. Routing that through
 * React state would re-render the tree ~60x/second, so the raw values live
 * here and the 3D code reads them inside useFrame instead.
 */

export type Vec2 = { x: number; y: number }

/** Raw pointer in normalised device coords, -1..1, origin at centre. */
export const pointer: Vec2 = { x: 0, y: 0 }
/** Critically damped pointer — what scenes should actually read. */
export const smoothPointer: Vec2 = { x: 0, y: 0 }
/** Document scroll progress, 0..1. Written by the Lenis hook. */
export const scroll = { progress: 0, velocity: 0, y: 0 }

let listening = false

function onPointerMove(event: PointerEvent) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1
  pointer.y = -((event.clientY / window.innerHeight) * 2 - 1)
}

function onPointerLeave() {
  pointer.x = 0
  pointer.y = 0
}

/** Idempotent: many components can ask for pointer tracking. */
export function startPointerTracking(): () => void {
  if (listening) return () => {}
  listening = true
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerleave', onPointerLeave)
  return () => {
    listening = false
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerleave', onPointerLeave)
  }
}

/**
 * Frame-rate independent damping. Call once per frame before reading
 * smoothPointer. `lambda` is roughly "how fast it catches up".
 */
export function dampPointer(delta: number, lambda = 4) {
  const t = 1 - Math.exp(-lambda * Math.min(delta, 0.1))
  smoothPointer.x += (pointer.x - smoothPointer.x) * t
  smoothPointer.y += (pointer.y - smoothPointer.y) * t
}

export const damp = (current: number, target: number, lambda: number, delta: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * Math.min(delta, 0.1)))
