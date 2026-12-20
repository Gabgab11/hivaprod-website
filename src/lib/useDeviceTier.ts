import { useSyncExternalStore } from 'react'

export type Tier = 'low' | 'mid' | 'high'

export type DeviceProfile = {
  tier: Tier
  webgl: boolean
  /** Scenes multiply particle/instance counts by this. */
  density: number
  /** Cap for the renderer's device pixel ratio. */
  dpr: [number, number]
  /** Bloom and friends are the first thing to go on weak hardware. */
  postprocessing: boolean
}

let cached: DeviceProfile | null = null

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    if (!gl) return false
    // Software rasterisers technically "support" WebGL but render at 5fps.
    const debug = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info')
    if (debug) {
      const renderer = String(
        (gl as WebGLRenderingContext).getParameter(debug.UNMASKED_RENDERER_WEBGL),
      ).toLowerCase()
      if (renderer.includes('swiftshader') || renderer.includes('llvmpipe')) return false
    }
    return true
  } catch {
    return false
  }
}

function detect(): DeviceProfile {
  if (typeof window === 'undefined') {
    return { tier: 'low', webgl: false, density: 0, dpr: [1, 1], postprocessing: false }
  }

  const webgl = detectWebGL()
  const cores = navigator.hardwareConcurrency ?? 4
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const narrow = window.innerWidth < 768

  let tier: Tier = 'high'
  if (narrow || coarse) tier = 'mid'
  if (cores <= 4 || memory <= 4) tier = narrow || coarse ? 'low' : 'mid'
  if (cores <= 2 || memory <= 2) tier = 'low'

  const profile: Record<Tier, Omit<DeviceProfile, 'tier' | 'webgl'>> = {
    high: { density: 1, dpr: [1, 1.75], postprocessing: true },
    mid: { density: 0.45, dpr: [1, 1.4], postprocessing: true },
    low: { density: 0.22, dpr: [1, 1], postprocessing: false },
  }

  return { tier, webgl, ...profile[tier] }
}

export function getDeviceProfile(): DeviceProfile {
  if (!cached) cached = detect()
  return cached
}

/** Static for the session — detection is not worth re-running on resize. */
const subscribe = () => () => {}

export function useDeviceProfile(): DeviceProfile {
  return useSyncExternalStore(subscribe, getDeviceProfile, getDeviceProfile)
}
