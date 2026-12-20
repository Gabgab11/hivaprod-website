import { AdditiveBlending, Color, NormalBlending, type Blending } from 'three'
import type { ResolvedTheme } from '../lib/theme'

/**
 * How each scene is lit per theme.
 *
 * Light mode is not an inversion. Additive blending over a light ground
 * clips to white, so the glowing passes switch to normal blending, the
 * accents darken for contrast, and bloom all but disappears. The result is
 * a dark sculptural object on paper rather than a washed-out negative.
 */
export type SceneScheme = {
  clear: Color
  /** Deepest body colour, used where a surface falls away from the light. */
  deep: Color
  accent: Color
  signal: Color
  brand: Color
  /** Colour added at grazing angles on the lattice cubes. */
  rim: Color

  fieldBlending: Blending
  fieldAlpha: number
  fieldSize: number

  /** Body alpha, rim strength and saturation lift of the hero object. */
  objectOpacity: number
  objectRim: number
  objectVibrance: number

  terrainBlending: Blending
  terrainOpacity: number

  bloomIntensity: number
  bloomThreshold: number
}

const DARK: SceneScheme = {
  clear: new Color('#08090D'),
  deep: new Color('#0B1020').multiplyScalar(0.55),
  accent: new Color('#386BFF'),
  signal: new Color('#00D9FF'),
  brand: new Color('#F6C458'),
  rim: new Color('#FFFFFF'),

  fieldBlending: AdditiveBlending,
  fieldAlpha: 1,
  fieldSize: 21,

  objectOpacity: 0.95,
  objectRim: 0.62,
  objectVibrance: 1.38,


  terrainBlending: AdditiveBlending,
  terrainOpacity: 0.7,

  bloomIntensity: 0.78,
  bloomThreshold: 0.36,
}

const LIGHT: SceneScheme = {
  clear: new Color('#F7F8FB'),
  // The core stays a dark object — that is what gives light mode its weight.
  deep: new Color('#0A1026'),
  accent: new Color('#3A63F0'),
  signal: new Color('#00B8E0'),
  brand: new Color('#B5820F'),
  // Rim darkens instead of lighting up, so cube edges still read.
  rim: new Color('#0B1020'),

  fieldBlending: NormalBlending,
  fieldAlpha: 0.5,
  fieldSize: 17,

  objectOpacity: 1,
  objectRim: 0.52,
  objectVibrance: 1.75,


  terrainBlending: NormalBlending,
  terrainOpacity: 0.85,

  bloomIntensity: 0.22,
  bloomThreshold: 0.72,
}

export const SCENE_SCHEMES: Record<ResolvedTheme, SceneScheme> = {
  dark: DARK,
  light: LIGHT,
}

export const getScheme = (theme: ResolvedTheme): SceneScheme => SCENE_SCHEMES[theme]

/** Ease a set of colour uniforms toward their new theme targets. */
export function lerpColors(
  pairs: Array<[{ value: Color }, Color]>,
  t: number,
) {
  for (const [uniform, target] of pairs) uniform.value.lerp(target, t)
}

/** Per-frame lerp factor from a damping rate — frame-rate independent. */
export const lerpAmount = (lambda: number, delta: number) =>
  1 - Math.exp(-lambda * Math.min(delta, 0.1))
