/**
 * A procedural skyline under construction, for the closing section.
 *
 * It is a background: a wide row of structures that runs the full width of
 * the section rather than one hero tower in a corner. Everything is
 * generated here as flat typed arrays — frame lines, floor plates,
 * structural nodes, crane masts and a ground grid — with a per-vertex
 * `level` the shader uses to grow the whole site out of the ground, storey
 * by storey. Setbacks are discrete, so columns stay truly vertical: a
 * tapered mesh reads as a cone, a stepped one reads as a building.
 */

type Pack = { positions: Float32Array; levels: Float32Array; seeds: Float32Array }
type Sink = { p: number[]; l: number[] }

export type StructureGeometry = {
  frame: Pack
  slabs: Pack
  nodes: Pack
  ground: Pack
  /** Static crane masts, drawn in the same paint as the jibs. */
  masts: Pack
  /** Jib, counter-jib and hoist rope, in crane-local space. Reused per crane. */
  crane: Pack
  /** The load on the hook, moved along the rope on its own. */
  load: Pack
  /** Where each crane's slewing ring sits: x, y, z. */
  cranes: Array<[number, number, number]>
  hoistX: number
  height: number
}

/** The tallest structure on the site. Everything else is a fraction of it. */
const TOTAL_HEIGHT = 13.8

/** Bays per side on the rows nearest the camera. */
const DIVISIONS = 4

/** How far the site runs either side of centre. */
const SPAN = 34

type TowerSpec = {
  x: number
  z: number
  floors: number
  halfX: number
  halfZ: number
  turn: number
  phase: number
  rise: number
  /** Bays per side. Distant rows get fewer: nobody can resolve them. */
  divisions: number
}

/** Discrete setbacks: a building loses footprint at height, not smoothly. */
function setback(t: number): number {
  if (t < 0.46) return 1
  if (t < 0.76) return 0.74
  return 0.5
}

function ring(spec: TowerSpec, floor: number): number[][] {
  const s = setback(floor / spec.floors)
  const hx = spec.halfX * s
  const hz = spec.halfZ * s
  const y = floor * spec.rise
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
    for (let d = 0; d < spec.divisions; d++) {
      const f = d / spec.divisions
      const px = ax + (bx - ax) * f
      const pz = az + (bz - az) * f
      points.push([spec.x + px * cos - pz * sin, y, spec.z + px * sin + pz * cos])
    }
  }
  return points
}

const corners = (spec: TowerSpec, floor: number) => {
  const r = ring(spec, floor)
  const d = spec.divisions
  return [r[0], r[d], r[d * 2], r[d * 3]]
}

function makeRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * Lay the site out on a setting-out grid.
 *
 * Every structure is square to the grid and every footprint is a whole
 * number of bays — a city block is not sketched freehand, and a building
 * that leans reads as a mistake rather than as style. Variety comes from
 * height, footprint and which row a building stands in, never from angle.
 */
const BAY = 0.46
const PITCH_X = 3
/**
 * Setting-out rows, back to front. The site fills the section in depth as
 * well as width: the far rows hold the skyline, the near ones close off the
 * bottom of the frame.
 */
const ROWS_Z = [-13, -9.2, -5.4, -1.6, 2.2, 6]

function layout(floors: number): TowerSpec[] {
  const random = makeRandom(0x5171e)
  const specs: TowerSpec[] = []
  const rise = TOTAL_HEIGHT / floors
  const steps = Math.round((SPAN * 2) / PITCH_X)

  const last = ROWS_Z.length - 1

  for (let i = 0; i <= steps; i++) {
    const x = -SPAN + i * PITCH_X
    for (let r = 0; r < ROWS_Z.length; r++) {
      // Gaps, so it reads as a city and not as a fence. The nearest rows are
      // the sparsest: they are closest to the copy.
      const gap = r >= last - 1 ? 0.5 : 0.28
      if (random() < gap) continue

      // Tall near the middle of the site, lower toward both ends, with noise —
      // so the silhouette has a centre without being a pyramid. Rows near the
      // camera stay low, so the foreground is a band and not a wall.
      const centre = 1 - Math.min(Math.abs(x) / SPAN, 1)
      const near = r / last
      const height = Math.min(0.24 + centre * 0.5 + random() * 0.4, 1) * (1 - near * 0.52)
      const storeys = Math.max(3, Math.round(floors * height))

      specs.push({
        x: x + (r % 2) * (PITCH_X * 0.5),
        z: ROWS_Z[r],
        floors: storeys,
        // Footprints are whole bays, so every face divides evenly.
        halfX: BAY * (2 + Math.floor(random() * 2)),
        halfZ: BAY * (2 + Math.floor(random() * 2)),
        turn: 0,
        phase: random() * 0.14,
        rise,
        divisions: r < 2 ? 2 : DIVISIONS,
      })
    }
  }
  return specs
}

export function buildStructure(floors: number): StructureGeometry {
  const specs = layout(floors)
  const height = TOTAL_HEIGHT

  const frame: Sink = { p: [], l: [] }
  const slabs: Sink = { p: [], l: [] }
  const nodes: Sink = { p: [], l: [] }
  const ground: Sink = { p: [], l: [] }
  const masts: Sink = { p: [], l: [] }
  const crane: Sink = { p: [], l: [] }
  const load: Sink = { p: [], l: [] }

  for (const spec of specs) {
    // Levels top out below 1 so the last storey still has build left to run.
    const levelOf = (p: number[]) => Math.min(p[1] / height, 1) * 0.74 + spec.phase
    const push = (into: Sink, ...points: number[][]) => {
      for (const p of points) {
        into.p.push(p[0], p[1], p[2])
        into.l.push(levelOf(p))
      }
    }

    for (let f = 0; f <= spec.floors; f++) {
      const r = ring(spec, f)

      for (let j = 0; j < r.length; j++) push(frame, r[j], r[(j + 1) % r.length])

      if (f < spec.floors) {
        const up = ring(spec, f + 1)
        for (let j = 0; j < r.length; j++) push(frame, r[j], up[j])
      }

      // An X brace every fifth storey, on one face, for structural rhythm.
      if (f < spec.floors - 1 && f % 5 === 2) {
        const up = ring(spec, f + 1)
        push(frame, r[0], up[DIVISIONS], r[DIVISIONS], up[0])
      }

      const c = corners(spec, f)
      push(slabs, c[0], c[1], c[2], c[0], c[2], c[3])
      if (f % 2 === 0) push(nodes, ...c)
    }
  }

  // --- Cranes ---------------------------------------------------------
  // The clearest signal that a site is live. Masts are static and rise with
  // the work; everything above the slewing ring turns, so it lives apart.
  const CRANE_TOP = TOTAL_HEIGHT * 1.04
  const MAST_HALF = 0.16
  const JIB = 5.2
  const COUNTER_JIB = 2.2
  const HOIST_X = 3.7
  const MAST_TIE = 0.92
  const cranes: Array<[number, number, number]> = [
    [-17.2, CRANE_TOP, -7.4],
    [-5.6, CRANE_TOP, -2.4],
    [7.8, CRANE_TOP, -8.2],
    [19.4, CRANE_TOP, -3.8],
  ]

  const quad: Array<[number, number]> = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]

  for (const [cx, , cz] of cranes) {
    const at = (sx: number, sz: number, y: number) => [cx + sx * MAST_HALF, y, cz + sz * MAST_HALF]
    const level = (y: number) => Math.min(y / height, 1) * 0.74 + 0.08
    for (let y = 0; y < CRANE_TOP - 0.01; y += MAST_TIE) {
      const top = Math.min(y + MAST_TIE, CRANE_TOP)
      for (let k = 0; k < 4; k++) {
        const [sx, sz] = quad[k]
        const [nx, nz] = quad[(k + 1) % 4]
        const a = at(sx, sz, y)
        const b = at(sx, sz, top)
        const c = at(nx, nz, y)
        const d = at(nx, nz, top)
        // Leg, tie and one diagonal per bay: a real lattice mast.
        masts.p.push(...a, ...b, ...a, ...c, ...a, ...d)
        masts.l.push(level(y), level(top), level(y), level(y), level(y), level(top))
      }
    }
  }

  const CRANE_LEVEL = 0.88
  const pushLocal = (into: Sink, pts: number[][], level = CRANE_LEVEL) => {
    for (const q of pts) {
      into.p.push(q[0], q[1], q[2])
      into.l.push(level)
    }
  }

  pushLocal(crane, [[0, 0, 0], [JIB, 0, 0]])
  pushLocal(crane, [[0, 0.6, 0], [JIB * 0.72, 0.2, 0]])
  pushLocal(crane, [[0, 0, 0], [-COUNTER_JIB, 0, 0]])
  pushLocal(crane, [[0, 0.6, 0], [-COUNTER_JIB, 0.24, 0]])
  // The A-frame every tower crane carries.
  pushLocal(crane, [[0, 0.6, 0], [0, 1.45, 0]])
  pushLocal(crane, [[0, 1.45, 0], [JIB * 0.72, 0.2, 0]])
  pushLocal(crane, [[0, 1.45, 0], [-COUNTER_JIB, 0.24, 0]])
  for (let x = 0.5; x < JIB * 0.72; x += 0.6) {
    const yTop = 0.6 - (x / (JIB * 0.72)) * 0.4
    pushLocal(crane, [[x, 0, 0], [x, yTop, 0]])
    pushLocal(crane, [[x, 0, 0], [x + 0.6, Math.max(yTop - 0.06, 0.2), 0]])
  }
  const cw = 0.4
  for (let k = 0; k < 4; k++) {
    const [ax, ay] = quad[k]
    const [bx, by] = quad[(k + 1) % 4]
    pushLocal(crane, [
      [-COUNTER_JIB + ax * cw * 0.5, ay * cw - 0.2, 0],
      [-COUNTER_JIB + bx * cw * 0.5, by * cw - 0.2, 0],
    ])
  }
  pushLocal(crane, [[HOIST_X, 0, 0], [HOIST_X, -CRANE_TOP, 0]])

  const lw = 0.32
  for (let k = 0; k < 4; k++) {
    const [ax, az] = quad[k]
    const [bx, bz] = quad[(k + 1) % 4]
    pushLocal(load, [[ax * lw, 0, az * lw], [bx * lw, 0, bz * lw]], 0.94)
    pushLocal(load, [[ax * lw, 0, az * lw], [ax * lw, 0.24, az * lw]], 0.94)
  }

  // --- Ground ---------------------------------------------------------
  // A setting-out grid on a platform with a visible edge, so the site sits
  // on something instead of floating on a plane that goes on forever.
  const EXTENT_X = SPAN + 4
  const EXTENT_Z = 17
  const STEP = 1.6
  const DEPTH = 0.5

  for (let g = -EXTENT_X; g <= EXTENT_X + 0.001; g += STEP) {
    ground.p.push(g, 0, -EXTENT_Z, g, 0, EXTENT_Z)
    ground.l.push(0, 0)
  }
  for (let g = -EXTENT_Z; g <= EXTENT_Z + 0.001; g += STEP) {
    ground.p.push(-EXTENT_X, 0, g, EXTENT_X, 0, g)
    ground.l.push(0, 0)
  }

  const slabCorners: Array<[number, number]> = [
    [-EXTENT_X, -EXTENT_Z],
    [EXTENT_X, -EXTENT_Z],
    [EXTENT_X, EXTENT_Z],
    [-EXTENT_X, EXTENT_Z],
  ]
  for (let k = 0; k < 4; k++) {
    const [ax, az] = slabCorners[k]
    const [bx, bz] = slabCorners[(k + 1) % 4]
    // Top edge, bottom edge and the corner drop between them.
    ground.p.push(ax, 0, az, bx, 0, bz)
    ground.p.push(ax, -DEPTH, az, bx, -DEPTH, bz)
    ground.p.push(ax, 0, az, ax, -DEPTH, az)
    ground.l.push(0, 0, 0, 0, 0, 0)
  }

  // Service runs across the platform: the roads and ducts of a real site.
  for (let k = 0; k < 7; k++) {
    const z = -EXTENT_Z + 1.4 + k * 2.7
    const x0 = -EXTENT_X + 1 + (k % 3) * 2.2
    ground.p.push(x0, 0.01, z, EXTENT_X - 1 - (k % 2) * 3.4, 0.01, z)
    ground.l.push(0, 0)
  }

  // A deterministic seed per vertex, for twinkle only — nothing geometric
  // depends on it, so the two ends of a line can never pull apart.
  let s = 0x9e37
  const pack = (src: Sink): Pack => {
    const seeds = new Float32Array(src.l.length)
    for (let i = 0; i < seeds.length; i++) {
      s = (s * 1664525 + 1013904223) >>> 0
      seeds[i] = s / 4294967296
    }
    return {
      positions: new Float32Array(src.p),
      levels: new Float32Array(src.l),
      seeds,
    }
  }

  return {
    frame: pack(frame),
    slabs: pack(slabs),
    nodes: pack(nodes),
    ground: pack(ground),
    masts: pack(masts),
    crane: pack(crane),
    load: pack(load),
    cranes,
    hoistX: HOIST_X,
    height,
  }
}
