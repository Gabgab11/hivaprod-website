import { useEffect, useRef, type ReactNode } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { BlendFunction, KernelSize } from 'postprocessing'
import { Monolith } from './Monolith'
import { Armature } from './Armature'
import { CameraRig } from './CameraRig'
import { SceneBackground } from './SceneBackground'
import { getScheme } from './scheme'
import { scroll } from '../lib/pointer'
import type { DeviceProfile } from '../lib/useDeviceTier'
import type { ResolvedTheme } from '../lib/theme'

/**
 * Keeps the object off the headline. On a wide screen it sits in the upper
 * right, opposite the type; on a narrow one it moves up and shrinks so the
 * copy below still has room.
 */
function Composition({ children }: { children: ReactNode }) {
  const width = useThree((state) => state.size.width)
  const wide = width >= 1024

  return (
    <group
      position={wide ? [3.35, 0.45, -0.6] : [0, 2.6, -1.1]}
      scale={wide ? 0.62 : 0.38}
    >
      {children}
    </group>
  )
}

type HeroSceneProps = {
  profile: DeviceProfile
  /** True while the tab is hidden or the scene has scrolled out of view. */
  paused: boolean
  theme: ResolvedTheme
}

/**
 * The hero environment. The whole scene is one lazily-imported chunk so the
 * first paint never waits on three.js.
 */
export default function HeroScene({ profile, paused, theme }: HeroSceneProps) {
  const scheme = getScheme(theme)
  const morphRef = useRef(0)
  const rafRef = useRef(0)

  /*
   * Scroll -> morph, read on its own rAF so no React render is involved.
   * The curve is deliberately not linear: both the block and the mark get a
   * plateau to sit in, otherwise each exists for one scroll pixel.
   */
  useEffect(() => {
    const update = () => {
      const unit = window.innerHeight || 1
      const t = Math.max(scroll.y / unit, 0)

      let raw: number
      if (t < 0.3) raw = 0                               // hold the block
      else if (t < 0.85) raw = (t - 0.3) / 0.55          // block -> mark
      else if (t < 1.35) raw = 1                         // hold the mark
      else raw = 1 + Math.min((t - 1.35) / 0.65, 1)      // mark -> dispersal

      // Ease each leg so the formation glides in and out of its plateau
      // instead of arriving at a constant rate and stopping dead.
      const leg = raw <= 1 ? raw : raw - 1
      const eased = leg * leg * (3 - 2 * leg)
      morphRef.current = raw <= 1 ? eased : 1 + eased
      rafRef.current = requestAnimationFrame(update)
    }
    rafRef.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return (
    <Canvas
      dpr={profile.dpr}
      frameloop={paused ? 'never' : 'always'}
      gl={{
        antialias: profile.tier === 'high',
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
      }}
      camera={{ fov: 42, near: 0.1, far: 90, position: [0, 0, 9.2] }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor(scheme.clear, 1)
        scene.background = null
      }}
    >
      <SceneBackground theme={theme} />
      <CameraRig paused={paused} />
      <Composition>
        <Monolith tier={profile.tier} morphRef={morphRef} paused={paused} theme={theme} />
        <Armature morphRef={morphRef} paused={paused} theme={theme} />
      </Composition>

      {profile.postprocessing && (
        <EffectComposer enableNormalPass={false} multisampling={0}>
          <Bloom
            intensity={scheme.bloomIntensity * (profile.tier === 'high' ? 1 : 0.75)}
            luminanceThreshold={scheme.bloomThreshold}
            luminanceSmoothing={0.45}
            kernelSize={profile.tier === 'high' ? KernelSize.LARGE : KernelSize.MEDIUM}
            mipmapBlur
          />
          <Vignette
            offset={0.28}
            darkness={theme === 'light' ? 0.28 : 0.72}
            blendFunction={BlendFunction.NORMAL}
          />
        </EffectComposer>
      )}
    </Canvas>
  )
}
