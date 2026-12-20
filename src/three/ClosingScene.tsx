import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { KernelSize } from 'postprocessing'
import {
  AdditiveBlending,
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
import { palette } from './palette'
import { damp, dampPointer, scroll, smoothPointer } from '../lib/pointer'
import type { DeviceProfile } from '../lib/useDeviceTier'

const SEGMENTS: Record<DeviceProfile['tier'], number> = { high: 72, mid: 44, low: 28 }

const CLOSING_PARTICLES: Record<DeviceProfile['tier'], number> = {
  high: 2200,
  mid: 1100,
  low: 500,
}

function Structure({ profile }: { profile: DeviceProfile }) {
  const groupRef = useRef<Group>(null)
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
      uColorLow: { value: palette.navy.clone().multiplyScalar(0.8) },
      uColorHigh: { value: palette.blue.clone() },
      uColorAccent: { value: palette.cyan.clone() },
    }),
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
      uColorAccent: { value: palette.amber.clone() },
      uColorHigh: { value: palette.cyan.clone() },
    }),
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
        blending: AdditiveBlending,
      }),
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
        blending: AdditiveBlending,
      }),
    [nodeUniforms],
  )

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
    dampPointer(delta, 3)

    uniforms.uTime.value += delta
    uniforms.uAmplitude.value = damp(uniforms.uAmplitude.value, 3.2, 1.2, delta)
    uniforms.uOpacity.value = damp(uniforms.uOpacity.value, 0.7, 1.4, delta)
    uniforms.uScroll.value = damp(uniforms.uScroll.value, scroll.progress, 2.5, delta)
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
export default function ClosingScene({ profile }: { profile: DeviceProfile }) {
  return (
    <Canvas
      dpr={profile.dpr}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 46, near: 0.1, far: 120, position: [0, 2.6, 15] }}
    >
      <Structure profile={profile} />
      <Field count={CLOSING_PARTICLES[profile.tier]} paused={false} lift={false} />
      {profile.postprocessing && (
        <EffectComposer enableNormalPass={false} multisampling={0}>
          <Bloom
            intensity={0.62}
            luminanceThreshold={0.3}
            luminanceSmoothing={0.6}
            kernelSize={KernelSize.LARGE}
            mipmapBlur
          />
        </EffectComposer>
      )}
    </Canvas>
  )
}
