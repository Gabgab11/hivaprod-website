import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { KernelSize } from 'postprocessing'
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  ShaderMaterial,
  Sphere,
  Vector2,
  Vector3,
} from 'three'
import {
  frameFragmentShader,
  nodeFragmentShader,
  nodeVertexShader,
  slabFragmentShader,
  structureVertexShader,
} from './shaders/structure'
import { buildStructure } from './tower'
import { Field } from './Field'
import { SceneBackground } from './SceneBackground'
import { getScheme, lerpAmount, lerpColors } from './scheme'
import { damp, dampPointer, smoothPointer } from '../lib/pointer'
import { DAMP } from '../lib/motion'
import type { DeviceProfile } from '../lib/useDeviceTier'
import type { ResolvedTheme } from '../lib/theme'

const FLOORS: Record<DeviceProfile['tier'], number> = { high: 30, mid: 20, low: 13 }

const CLOSING_PARTICLES: Record<DeviceProfile['tier'], number> = {
  high: 1600,
  mid: 900,
  low: 420,
}

/** Storeys per second once the section is on screen. */
const BUILD_RATE = 0.42

type Pack = { positions: Float32Array; levels: Float32Array; seeds: Float32Array }

function toGeometry(pack: Pack, radius: number): BufferGeometry {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(pack.positions, 3))
  geometry.setAttribute('aLevel', new BufferAttribute(pack.levels, 1))
  geometry.setAttribute('aSeed', new BufferAttribute(pack.seeds, 1))
  // Vertices are raised in the shader, so an automatic bounds pass is wrong.
  geometry.boundingSphere = new Sphere(new Vector3(), radius)
  return geometry
}

/** Section G's structure: a building cluster assembling itself. */
function Structure({ profile, theme }: { profile: DeviceProfile; theme: ResolvedTheme }) {
  const groupRef = useRef<Group>(null)
  const scheme = getScheme(theme)
  const dpr = useThree((state) => state.viewport.dpr)

  const geometries = useMemo(() => {
    const built = buildStructure(FLOORS[profile.tier])
    const radius = built.height + 14
    return {
      frame: toGeometry(built.frame, radius),
      slabs: toGeometry(built.slabs, radius),
      nodes: toGeometry(built.nodes, radius),
      ground: toGeometry(built.ground, radius),
    }
  }, [profile.tier])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBuild: { value: 0 },
      uOpacity: { value: 0 },
      uPointer: { value: new Vector2(0, 0) },
      uColorLow: { value: scheme.deep.clone() },
      uColorHigh: { value: scheme.accent.clone() },
      uColorAccent: { value: scheme.signal.clone() },
    }),
    // Built once; theme changes are eased in useFrame instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // The ground plane is context, not subject: it gets its own opacity so it
  // can sit far under the frame without dimming the towers with it.
  const groundUniforms = useMemo(
    () => ({ ...uniforms, uOpacity: { value: 0 } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uniforms],
  )

  const nodeUniforms = useMemo(
    () => ({
      uTime: uniforms.uTime,
      uBuild: uniforms.uBuild,
      uPointer: uniforms.uPointer,
      uOpacity: uniforms.uOpacity,
      uPixelRatio: { value: 1 },
      uSize: { value: 15 },
      uColorAccent: { value: scheme.brand.clone() },
      uColorHigh: { value: scheme.signal.clone() },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uniforms],
  )

  const materials = useMemo(() => {
    const line = new ShaderMaterial({
      vertexShader: structureVertexShader,
      fragmentShader: frameFragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
    })
    const slab = new ShaderMaterial({
      vertexShader: structureVertexShader,
      fragmentShader: slabFragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    })
    const ground = new ShaderMaterial({
      vertexShader: structureVertexShader,
      fragmentShader: frameFragmentShader,
      uniforms: groundUniforms,
      transparent: true,
      depthWrite: false,
    })
    const node = new ShaderMaterial({
      vertexShader: nodeVertexShader,
      fragmentShader: nodeFragmentShader,
      uniforms: nodeUniforms,
      transparent: true,
      depthWrite: false,
    })
    return { line, slab, ground, node }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uniforms, groundUniforms, nodeUniforms])

  // Additive light over a light ground clips to white, so the blend mode
  // itself is part of the theme.
  useEffect(() => {
    for (const material of Object.values(materials)) {
      material.blending = scheme.terrainBlending
      material.needsUpdate = true
    }
  }, [materials, scheme.terrainBlending])

  useEffect(() => {
    nodeUniforms.uPixelRatio.value = dpr
  }, [dpr, nodeUniforms])

  useEffect(
    () => () => {
      for (const geometry of Object.values(geometries)) geometry.dispose()
      for (const material of Object.values(materials)) material.dispose()
    },
    [geometries, materials],
  )

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 20)
    dampPointer(delta, DAMP.pointer)

    uniforms.uTime.value += delta
    // The cluster is mounted when the section comes into view, so a plain
    // ramp is the arrival: you scroll down and the thing builds in front of you.
    uniforms.uBuild.value = Math.min(uniforms.uBuild.value + delta * BUILD_RATE, 1)

    const tint = lerpAmount(2.2, delta)
    lerpColors(
      [
        [uniforms.uColorLow, scheme.deep],
        [uniforms.uColorHigh, scheme.accent],
        [uniforms.uColorAccent, scheme.signal],
        [nodeUniforms.uColorAccent, scheme.brand],
        [nodeUniforms.uColorHigh, scheme.signal],
      ],
      tint,
    )

    uniforms.uOpacity.value = damp(uniforms.uOpacity.value, scheme.terrainOpacity, 1.4, delta)
    groundUniforms.uOpacity.value = damp(
      groundUniforms.uOpacity.value,
      scheme.terrainOpacity * 0.16,
      1.4,
      delta,
    )
    uniforms.uPointer.value.set(smoothPointer.x, smoothPointer.y)

    const group = groupRef.current
    if (group) {
      // A slow walk around the cluster, nudged by the cursor.
      group.rotation.y = damp(group.rotation.y, -0.42 + smoothPointer.x * 0.26, 1.6, delta)
      group.position.y = damp(group.position.y, -3.4 + smoothPointer.y * 0.3, 1.8, delta)
    }
  })

  return (
    <group ref={groupRef} position={[4.6, -3.4, -2]} scale={0.5}>
      <lineSegments geometry={geometries.ground} material={materials.ground} frustumCulled={false} />
      <mesh geometry={geometries.slabs} material={materials.slab} frustumCulled={false} />
      <lineSegments geometry={geometries.frame} material={materials.line} frustumCulled={false} />
      <points geometry={geometries.nodes} material={materials.node} frustumCulled={false} />
    </group>
  )
}

/** Section G's evolving structure. Mounted only once the section is in view. */
export default function ClosingScene({
  profile,
  theme,
}: {
  profile: DeviceProfile
  theme: ResolvedTheme
}) {
  const scheme = getScheme(theme)
  return (
    <Canvas
      dpr={profile.dpr}
      gl={{ antialias: profile.tier === 'high', alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 46, near: 0.1, far: 120, position: [0, 2.6, 15] }}
    >
      <SceneBackground theme={theme} />
      <Structure profile={profile} theme={theme} />
      <Field count={CLOSING_PARTICLES[profile.tier]} paused={false} theme={theme} lift={false} />
      {profile.postprocessing && (
        <EffectComposer enableNormalPass={false} multisampling={0}>
          <Bloom
            intensity={scheme.bloomIntensity * 0.8}
            luminanceThreshold={scheme.bloomThreshold}
            luminanceSmoothing={0.6}
            kernelSize={KernelSize.LARGE}
            mipmapBlur
          />
        </EffectComposer>
      )}
    </Canvas>
  )
}
