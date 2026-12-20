/**
 * Motion constants shared by CSS and canvas.
 *
 * The damping rates live in tokens.css so the 3D scenes and the DOM can't
 * drift apart. Read once at module load — they don't change at runtime.
 */

function tokenNumber(name: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name)
  const value = Number.parseFloat(raw)
  return Number.isFinite(value) ? value : fallback
}

export const DAMP = {
  pointer: tokenNumber('--damp-pointer', 3.2),
  camera: tokenNumber('--damp-camera', 2.4),
  morph: tokenNumber('--damp-morph', 2.6),
  slow: tokenNumber('--damp-slow', 1.2),
} as const

/** Matches --ease-out-expo, for Framer Motion. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const
/** Matches --ease-soft. */
export const EASE_SOFT = [0.33, 1, 0.68, 1] as const

/** Durations in seconds, mirroring --dur-* in tokens.css. */
export const DUR = {
  d1: 0.15,
  d2: 0.26,
  d3: 0.44,
  d4: 0.68,
  d5: 1.1,
} as const

/**
 * One spring for every interface transition that isn't a scroll reveal.
 * Critically damped enough to never overshoot into wobble.
 */
export const SPRING = { type: 'spring', stiffness: 320, damping: 34, mass: 0.8 } as const
