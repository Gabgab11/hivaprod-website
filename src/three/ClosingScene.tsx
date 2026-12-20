import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { KernelSize } from 'postprocessing'
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  PlaneGeometry,
  ShaderMaterial,
  Sphere,
  Vector2,
  Vector3,
  WireframeGeometry,
} from 'three'
import {
  nodeFragmentShader,
  nodeVertexShader,
  terrainFragmentShader,
  terrainVertexShader,
} from './shaders/terrain'
import { Field } from './Field'
import { SceneBackground } from './SceneBackground'
import { getScheme, lerpAmount, lerpColors } from './scheme'
import { damp, dampPointer, scroll, smoothPointer } from '../lib/pointer'
import { DAMP } from '../lib/motion'
import type { DeviceProfile } from '../lib/useDeviceTier'
import type { ResolvedTheme } from '../lib/theme'

const SEGMENTS: Record<DeviceProfile['tier'], number> = { high: 72, mid: 44, low: 28 }

const CLOSING_PARTICLES: Record<DeviceProfile['tier'], number> = {
  high: 2200,
  mid: 1100,
  low: 500,
}

function Structure({ profile, theme }: { profile: DeviceProfile; theme: ResolvedTheme }) {
  const groupRef = useRef<Group>(null)
  const scheme = getScheme(theme)
  const dpr = useThree((state) => state.viewport.dpr)
  const segments = SEGMENTS[profile.tier]

  const { lineGeometry, nodeGeometry, planeGeometry } = useMemo(() => {
    const plane = new PlaneGeometry(44, 36, segments, Math.round(segments * 0.8))
    const wire = new WireframeGeometry(plane)

    // Nodes sit on the same grid vertices the wireframe is built from.
    const source = plane.attributes.position.array as Float32Array
    const nodes = new BufferGeometry()
    nodes.setAttribute('position', new BufferAttribute(Float32Array.from(source), 3))
    nodes.boundingSphere = new Sphere(new Vector3(), 40)
    wire.boundingSphere = new Sphere(new Vector3(), 40)

    return { lineGeometry: wire, nodeGeometry: nodes, planeGeometry: plane }
  }, [segments])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 0 },
      uScroll: { value: 0 },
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

  const nodeUniforms = useMemo(
    () => ({
      uTime: uniforms.uTime,
      uAmplitude: uniforms.uAmplitude,
      uScroll: uniforms.uScroll,
      uPointer: uniforms.uPointer,
      uOpacity: uniforms.uOpacity,
      uPixelRatio: { value: 1 },
      uSize: { value: 19 },
      uColorAccent: { value: scheme.brand.clone() },
      uColorHigh: { value: scheme.signal.clone() },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uniforms],
  )

  const lineMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: terrainVertexShader,
        fragmentShader: terrainFragmentShader,
        uniforms,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: scheme.terrainBlending,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uniforms],
  )

  const nodeMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: nodeVertexShader,
        fragmentShader: nodeFragmentShader,
        uniforms: nodeUniforms,
        transparent: true,
        depthWrite: false,
        blending: scheme.terrainBlending,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nodeUniforms],
  )

  // Additive light over a light ground clips to white, so the blend mode
  // itself is part of the theme.
  useEffect(() => {
    for (const material of [lineMaterial, nodeMaterial]) {
      material.blending = scheme.terrainBlending
      material.needsUpdate = true
    }
  }, [lineMaterial, nodeMaterial, scheme.terrainBlending])

  useEffect(() => {
    nodeUniforms.uPixelRatio.value = dpr
  }, [dpr, nodeUniforms])

  useEffect(
    () => () => {
      lineGeometry.dispose()
      nodeGeometry.dispose()
      planeGeometry.dispose()
      lineMaterial.dispose()
      nodeMaterial.dispose()
    },
    [lineGeometry, nodeGeometry, planeGeometry, lineMaterial, nodeMaterial],
  )

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 20)
    dampPointer(delta, DAMP.pointer)

    uniforms.uTime.value += delta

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

    uniforms.uAmplitude.value = damp(uniforms.uAmplitude.value, 3.2, DAMP.slow, delta)
    uniforms.uOpacity.value = damp(uniforms.uOpacity.value, scheme.terrainOpacity, 1.4, delta)
    uniforms.uScroll.value = damp(uniforms.uScroll.value, scroll.progress, DAMP.camera, delta)
    uniforms.uPointer.value.set(smoothPointer.x, smoothPointer.y)

    const group = groupRef.current
    if (group) {
      group.rotation.z = damp(group.rotation.z, smoothPointer.x * 0.08, 1.8, delta)
      group.position.y = damp(group.position.y, -7.2 + smoothPointer.y * 0.6, 1.8, delta)
    }
  })

  return (
    <group ref={groupRef} rotation={[-1.3, 0, 0]} position={[0, -7.2, 0]}>
      <lineSegments geometry={lineGeometry} material={lineMaterial} frustumCulled={false} />
      <points geometry={nodeGeometry} material={nodeMaterial} frustumCulled={false} />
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
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 46, near: 0.1, far: 120, position: [0, 2.6, 15] }}
    >
      <SceneBackground theme={theme} />
      <Structure profile={profile} theme={theme} />
      <Field
        count={CLOSING_PARTICLES[profile.tier]}
        paused={false}
        theme={theme}
        lift={false}
      />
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
