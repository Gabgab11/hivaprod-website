import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { KernelSize } from 'postprocessing'
import {
  BufferAttribute,
  BufferGeometry,
  Color,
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

const FLOORS: Record<DeviceProfile['tier'], number> = { high: 26, mid: 17, low: 11 }

const CLOSING_PARTICLES: Record<DeviceProfile['tier'], number> = {
  high: 1600,
  mid: 900,
  low: 420,
}

/** How long the site takes to top out, in seconds. */
const BUILD_SECONDS = 3.2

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

/**
 * Section G's backdrop: a site under construction, running the full width of
 * the section. The structures are drawn in cool hairlines and the cranes in
 * the brand amber — on a site, the plant is the only thing that is painted.
 */
function Site({ profile, theme }: { profile: DeviceProfile; theme: ResolvedTheme }) {
  const groupRef = useRef<Group>(null)
  const craneRefs = useRef<Array<Group | null>>([])
  const loadRefs = useRef<Array<Group | null>>([])
  const startedAt = useRef(0)
  const scheme = getScheme(theme)
  const dpr = useThree((state) => state.viewport.dpr)

  const built = useMemo(() => buildStructure(FLOORS[profile.tier]), [profile.tier])

  const geometries = useMemo(() => {
    const radius = built.height + 44
    return {
      frame: toGeometry(built.frame, radius),
      slabs: toGeometry(built.slabs, radius),
      nodes: toGeometry(built.nodes, radius),
      ground: toGeometry(built.ground, radius),
      masts: toGeometry(built.masts, radius),
      crane: toGeometry(built.crane, radius),
      load: toGeometry(built.load, radius),
    }
  }, [built])

  const shared = useMemo(
    () => ({
      uTime: { value: 0 },
      uBuild: { value: 0 },
      uPointer: { value: new Vector2(0, 0) },
    }),
    [],
  )

  /** One colour set per pass; they all share the clock and the build. */
  const makeUniforms = (low: Color, high: Color, accent: Color) => ({
    ...shared,
    uOpacity: { value: 0 },
    uColorLow: { value: low.clone() },
    uColorHigh: { value: high.clone() },
    uColorAccent: { value: accent.clone() },
  })

  const uniforms = useMemo(
    () => ({
      // Structures: deep body, pale hairlines, amber where the work front is.
      frame: makeUniforms(scheme.deep, scheme.rim, scheme.brand),
      // The platform is context, so it gets its own, much lower opacity.
      ground: makeUniforms(scheme.deep, scheme.accent, scheme.signal),
      // Plant is painted: amber through and through.
      crane: makeUniforms(scheme.brand.clone().multiplyScalar(0.45), scheme.brand, scheme.rim),
      node: {
        ...shared,
        uOpacity: { value: 0 },
        uPixelRatio: { value: 1 },
        uSize: { value: 13 },
        uColorAccent: { value: scheme.brand.clone() },
        uColorHigh: { value: scheme.rim.clone() },
      },
    }),
    // Built once; theme changes are eased in useFrame instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const materials = useMemo(() => {
    const line = (u: object) =>
      new ShaderMaterial({
        vertexShader: structureVertexShader,
        fragmentShader: frameFragmentShader,
        uniforms: u as never,
        transparent: true,
        depthWrite: false,
      })
    return {
      frame: line(uniforms.frame),
      ground: line(uniforms.ground),
      crane: line(uniforms.crane),
      slab: new ShaderMaterial({
        vertexShader: structureVertexShader,
        fragmentShader: slabFragmentShader,
        uniforms: uniforms.frame as never,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      }),
      node: new ShaderMaterial({
        vertexShader: nodeVertexShader,
        fragmentShader: nodeFragmentShader,
        uniforms: uniforms.node as never,
        transparent: true,
        depthWrite: false,
      }),
    }
  }, [uniforms])

  // Additive light over a light ground clips to white, so the blend mode
  // itself is part of the theme.
  useEffect(() => {
    for (const material of Object.values(materials)) {
      material.blending = scheme.terrainBlending
      material.needsUpdate = true
    }
  }, [materials, scheme.terrainBlending])

  useEffect(() => {
    uniforms.node.uPixelRatio.value = dpr
  }, [dpr, uniforms])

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

    shared.uTime.value += delta

    // Timed from the clock, not from accumulated deltas — a slow device
    // should get a coarser build, never a half-finished one.
    const now = performance.now()
    if (startedAt.current === 0) startedAt.current = now
    shared.uBuild.value = Math.min((now - startedAt.current) / (BUILD_SECONDS * 1000), 1)
    shared.uPointer.value.set(smoothPointer.x, smoothPointer.y)

    const tint = lerpAmount(2.2, delta)
    lerpColors(
      [
        [uniforms.frame.uColorLow, scheme.deep],
        [uniforms.frame.uColorHigh, scheme.rim],
        [uniforms.frame.uColorAccent, scheme.brand],
        [uniforms.ground.uColorLow, scheme.deep],
        [uniforms.ground.uColorHigh, scheme.accent],
        [uniforms.ground.uColorAccent, scheme.signal],
        [uniforms.crane.uColorHigh, scheme.brand],
        [uniforms.crane.uColorAccent, scheme.rim],
        [uniforms.node.uColorAccent, scheme.brand],
        [uniforms.node.uColorHigh, scheme.rim],
      ],
      tint,
    )
    uniforms.crane.uColorLow.value.lerp(scheme.brand.clone().multiplyScalar(0.45), tint)

    const base = scheme.terrainOpacity
    uniforms.frame.uOpacity.value = damp(uniforms.frame.uOpacity.value, base, 1.4, delta)
    uniforms.node.uOpacity.value = damp(uniforms.node.uOpacity.value, base, 1.4, delta)
    uniforms.crane.uOpacity.value = damp(uniforms.crane.uOpacity.value, base * 1.5, 1.4, delta)
    uniforms.ground.uOpacity.value = damp(uniforms.ground.uOpacity.value, base * 0.3, 1.4, delta)

    // The site never finishes: the cranes slew, the hooks run, the work band
    // keeps climbing. A site that tops out and holds still is a render.
    const clock = shared.uTime.value
    craneRefs.current.forEach((crane, i) => {
      if (crane) crane.rotation.y = Math.sin(clock * (0.07 + i * 0.023) + i * 2.1) * 1.8 + i
    })
    loadRefs.current.forEach((load, i) => {
      if (load) {
        load.position.y =
          -built.cranes[i][1] * (0.56 + 0.38 * Math.cos(clock * (0.2 + i * 0.06) + i * 1.3))
      }
    })

    const group = groupRef.current
    if (group) {
      // A slow walk around the site, nudged by the cursor.
      group.rotation.y = damp(group.rotation.y, -0.22 + smoothPointer.x * 0.12, 1.6, delta)
      group.position.y = damp(group.position.y, -4.0 + smoothPointer.y * 0.25, 1.8, delta)
    }
  })

  return (
    <group ref={groupRef} position={[0, -4.0, -6]} rotation={[0, -0.16, 0]} scale={0.56}>
      <lineSegments geometry={geometries.ground} material={materials.ground} frustumCulled={false} />
      <mesh geometry={geometries.slabs} material={materials.slab} frustumCulled={false} />
      <lineSegments geometry={geometries.frame} material={materials.frame} frustumCulled={false} />
      <lineSegments geometry={geometries.masts} material={materials.crane} frustumCulled={false} />
      <points geometry={geometries.nodes} material={materials.node} frustumCulled={false} />

      {built.cranes.map((position, i) => (
        <group
          key={position.join(',')}
          ref={(node) => {
            craneRefs.current[i] = node
          }}
          position={position}
        >
          <lineSegments
            geometry={geometries.crane}
            material={materials.crane}
            frustumCulled={false}
          />
          <group
            ref={(node) => {
              loadRefs.current[i] = node
            }}
            position={[built.hoistX, 0, 0]}
          >
            <lineSegments
              geometry={geometries.load}
              material={materials.crane}
              frustumCulled={false}
            />
          </group>
        </group>
      ))}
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
      gl={{
        antialias: profile.tier === 'high',
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
      }}
      camera={{ fov: 42, near: 0.1, far: 160, position: [0, 6.2, 17] }}
      onCreated={({ camera }) => {
        // Looking down on the site, the way a site is drawn.
        camera.lookAt(0, -1.4, -6)
      }}
    >
      <SceneBackground theme={theme} />
      <Site profile={profile} theme={theme} />
      <Field count={CLOSING_PARTICLES[profile.tier]} paused={false} theme={theme} lift={false} />
      {profile.postprocessing && (
        <EffectComposer enableNormalPass={false} multisampling={0}>
          <Bloom
            intensity={scheme.bloomIntensity * 0.9}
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
