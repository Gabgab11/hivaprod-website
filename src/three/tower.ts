/**
 * A procedural building cluster for the closing section.
 *
 * Everything is generated here as flat typed arrays — frame lines, floor
 * plates, structural nodes and a ground grid — with a per-vertex `level`
 * that the shader uses to grow the structure out of the ground, storey by
 * storey. Setbacks are discrete, so the columns stay truly vertical: a
 * tapered mesh reads as a cone, a stepped one reads as a tower.
 */

type Pack = { positions: Float32Array; levels: Float32Array; seeds: Float32Array }

export type StructureGeometry = {
  frame: Pack
  slabs: Pack
  nodes: Pack
  ground: Pack
  height: number
}

type TowerSpec = {
  x: number
  z: number
  floors: number
  halfX: number
  halfZ: number
  /** Rotation around its own axis, radians. */
  turn: number
  /** Delay in the build order, so the cluster does not rise in lockstep. */
  phase: number
}

const FLOOR_HEIGHT = 0.46
/** Columns per side, so each floor ring has 4 * DIVISIONS posts. */
const DIVISIONS = 3

/** Discrete setbacks: the tower loses footprint at two heights, not smoothly. */
function setback(t: number): number {
  if (t < 0.44) return 1
  if (t < 0.74) return 0.72
  return 0.46
}

function ring(spec: TowerSpec, floor: number): number[][] {
  const t = floor / spec.floors
  const s = setback(t)
  const hx = spec.halfX * s
  const hz = spec.halfZ * s
  const y = floor * FLOOR_HEIGHT
  const cos = Math.cos(spec.turn)
  const sin = Math.sin(spec.turn)

  const points: number[][] = []
  const edges: Array<[number, number, number, number]> = [
    [-hx, -hz, hx, -hz],
    [hx, -hz, hx, hz],
    [hx, hz, -hx, hz],
    [-hx, hz, -hx, -hz],
  ]
  for (const [ax, az, bx, bz] of edges) {
    for (let d = 0; d < DIVISIONS; d++) {
      const f = d / DIVISIONS
      const px = ax + (bx - ax) * f
      const pz = az + (bz - az) * f
      points.push([spec.x + px * cos - pz * sin, y, spec.z + px * sin + pz * cos])
    }
  }
  return points
}

function corners(spec: TowerSpec, floor: number): number[][] {
  const r = ring(spec, floor)
  return [r[0], r[DIVISIONS], r[DIVISIONS * 2], r[DIVISIONS * 3]]
}

export function buildStructure(floors: number): StructureGeometry {
  const towers: TowerSpec[] = [
    { x: 0, z: 0, floors, halfX: 1.46, halfZ: 1.24, turn: 0, phase: 0 },
    {
      x: -3.5, z: -2.1, floors: Math.max(4, Math.round(floors * 0.62)),
      halfX: 1.1, halfZ: 1.1, turn: 0.38, phase: 0.1,
    },
    {
      x: 3.1, z: -1.5, floors: Math.max(4, Math.round(floors * 0.46)),
      halfX: 1.26, halfZ: 0.92, turn: -0.22, phase: 0.05,
    },
  ]
  const height = floors * FLOOR_HEIGHT

  const frame = { p: [] as number[], l: [] as number[] }
  const slabs = { p: [] as number[], l: [] as number[] }
  const nodes = { p: [] as number[], l: [] as number[] }
  const ground = { p: [] as number[], l: [] as number[] }

  for (const spec of towers) {
    // Levels top out below 1 so the last storey still has build left to run.
    const levelOf = (p: number[]) => Math.min(p[1] / height, 1) * 0.76 + spec.phase

    const push = (into: { p: number[]; l: number[] }, ...points: number[][]) => {
      for (const p of points) {
        into.p.push(p[0], p[1], p[2])
        into.l.push(levelOf(p))
      }
    }

    for (let f = 0; f <= spec.floors; f++) {
      const r = ring(spec, f)

      // Perimeter beam.
      for (let j = 0; j < r.length; j++) push(frame, r[j], r[(j + 1) % r.length])

      // Columns up to the next floor, matched post for post.
      if (f < spec.floors) {
        const up = ring(spec, f + 1)
        for (let j = 0; j < r.length; j++) push(frame, r[j], up[j])
      }

      // An X brace every fifth storey, on one face, for structural rhythm.
      if (f < spec.floors - 1 && f % 5 === 2) {
        const up = ring(spec, f + 1)
        push(frame, r[0], up[DIVISIONS], r[DIVISIONS], up[0])
      }

      // Floor plate, as two triangles.
      const c = corners(spec, f)
      push(slabs, c[0], c[1], c[2], c[0], c[2], c[3])

      // Joints: every other floor, so the point pass stays sparse.
      if (f % 2 === 0) push(nodes, ...c)
    }
  }

  // Ground grid, so the cluster stands on something.
  const EXTENT = 6.5
  const STEP = 1.3
  for (let g = -EXTENT; g <= EXTENT + 0.001; g += STEP) {
    ground.p.push(-EXTENT, 0, g, EXTENT, 0, g, g, 0, -EXTENT, g, 0, EXTENT)
    ground.l.push(0, 0, 0, 0)
  }

  // A deterministic seed per vertex, for twinkle only — nothing geometric
  // depends on it, so the two ends of a line can never pull apart.
  let s = 0x9e37
  const pack = (src: { p: number[]; l: number[] }): Pack => {
    const positions = new Float32Array(src.p)
    const levels = new Float32Array(src.l)
    const seeds = new Float32Array(levels.length)
    for (let i = 0; i < seeds.length; i++) {
      s = (s * 1664525 + 1013904223) >>> 0
      seeds[i] = s / 4294967296
    }
    return { positions, levels, seeds }
  }

  return {
    frame: pack(frame),
    slabs: pack(slabs),
    nodes: pack(nodes),
    ground: pack(ground),
    height,
  }
}
