/**
 * Point clouds the lattice morphs between. All three return the same number
 * of points in the same order, so instance i has a target in each formation.
 *
 * Formation A is deliberately not a sphere of particles. It is an exploded
 * technical assembly — nested frames, rails, arcs and measurement ticks held
 * apart in space around an amber core — because a glowing particle ball is
 * the single most reused hero in the genre, and this studio sells precision.
 */

const TAU = Math.PI * 2

/** Cells of the Hivaprod mark on a 3x3 grid: two uprights plus a core. */
const MARK_CELLS: Array<[number, number, boolean]> = [
  [0, 0, false], [0, 1, false], [0, 2, false],
  [2, 0, false], [2, 1, false], [2, 2, false],
  [1, 1, true], // the amber core
]

export type Formations = {
  mark: Float32Array
  shell: Float32Array
  constellation: Float32Array
  seeds: Float32Array
  scales: Float32Array
}

/** Deterministic PRNG so the composition is identical on every load. */
function makeRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** A point travelling the perimeter of a square, p in [0, 1). */
function squarePerimeter(p: number, half: number): [number, number] {
  const t = (p % 1) * 4
  const side = Math.floor(t)
  const f = t - side
  const a = (f - 0.5) * 2 * half
  if (side === 0) return [a, -half]
  if (side === 1) return [half, a]
  if (side === 2) return [-a, half]
  return [-half, -a]
}

// The assembly, part by part. Shares are fractions of the non-core instances.
const FRAME_HALF = [2.62, 1.94, 1.3]
const FRAME_Z = [-1.3, 0.12, 1.34]
const RAIL_COUNT = 5
const ARC_RADIUS = [2.34, 1.58]
const ARC_TILT = [0.92, -0.58]
const TICK_STEPS = 3
const TICK_RADIUS = 2.96

export function buildFormations(count: number): Formations {
  const random = makeRandom(0x1a7a)

  const mark = new Float32Array(count * 3)
  const shell = new Float32Array(count * 3)
  const constellation = new Float32Array(count * 3)
  const seeds = new Float32Array(count * 3)
  const scales = new Float32Array(count)

  const PITCH = 1.55
  const CELL = 1.18
  const DEPTH = 0.5

  // Core cubes are picked on a stride rather than a prefix, so they scatter
  // through every formation instead of pooling at one end of the index.
  const CORE_STRIDE = 29
  const limbCells = MARK_CELLS.filter(([, , core]) => !core)

  // Points are laid on a stratified sub-grid inside each cell, not sprayed
  // at random: that is the difference between the mark reading as six solid
  // blocks and reading as six smudges.
  const coreTotal = Math.ceil(count / CORE_STRIDE)
  const limbTotal = count - coreTotal
  const perCell = Math.ceil(limbTotal / limbCells.length)
  const LAYERS = 2
  const side = Math.max(2, Math.ceil(Math.sqrt(perCell / LAYERS)))
  const coreSide = Math.max(2, Math.ceil(Math.sqrt(coreTotal / LAYERS)))

  // Where each part of the assembly starts and ends in the non-core index.
  const framesEnd = Math.floor(limbTotal * 0.36)
  const railsEnd = Math.floor(limbTotal * 0.52)
  const arcsEnd = Math.floor(limbTotal * 0.75)
  const ticksEnd = Math.floor(limbTotal * 0.9)

  let limbIndex = 0
  let coreIndex = 0

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const isCore = i % CORE_STRIDE === 0
    const n = isCore ? coreIndex++ : limbIndex++

    // --- A: the Hivaprod mark -----------------------------------------
    if (isCore) {
      const extent = CELL * 0.6
      const step = extent / coreSide
      const gx = n % coreSide
      const gy = Math.floor(n / coreSide) % coreSide
      const gz = Math.floor(n / (coreSide * coreSide)) % LAYERS
      mark[i3 + 0] = (gx + 0.5) * step - extent / 2 + (random() - 0.5) * step * 0.4
      mark[i3 + 1] = (gy + 0.5) * step - extent / 2 + (random() - 0.5) * step * 0.4
      mark[i3 + 2] = (gz / (LAYERS - 1) - 0.5) * DEPTH * 0.7
    } else {
      const [col, row] = limbCells[n % limbCells.length]
      const slot = Math.floor(n / limbCells.length)
      const step = CELL / side
      const gx = slot % side
      const gy = Math.floor(slot / side) % side
      const gz = Math.floor(slot / (side * side)) % LAYERS
      mark[i3 + 0] =
        (col - 1) * PITCH + (gx + 0.5) * step - CELL / 2 + (random() - 0.5) * step * 0.35
      mark[i3 + 1] =
        (row - 1) * PITCH + (gy + 0.5) * step - CELL / 2 + (random() - 0.5) * step * 0.35
      mark[i3 + 2] = (gz / (LAYERS - 1) - 0.5) * DEPTH
    }

    // --- B: the exploded assembly --------------------------------------
    if (isCore) {
      // The amber payload: a small dense block suspended at the centre.
      const extent = 0.82
      const s = Math.max(2, Math.ceil(Math.cbrt(coreTotal)))
      const stepC = extent / s
      shell[i3 + 0] = ((n % s) + 0.5) * stepC - extent / 2 + (random() - 0.5) * stepC * 0.5
      shell[i3 + 1] =
        (((Math.floor(n / s) % s) + 0.5) * stepC - extent / 2) + (random() - 0.5) * stepC * 0.5
      shell[i3 + 2] =
        (((Math.floor(n / (s * s)) % s) + 0.5) * stepC - extent / 2) +
        (random() - 0.5) * stepC * 0.5
    } else if (n < framesEnd) {
      // Three nested square frames, held apart in depth.
      const f = n % FRAME_HALF.length
      const slot = Math.floor(n / FRAME_HALF.length)
      const total = Math.max(Math.ceil(framesEnd / FRAME_HALF.length), 1)
      const [x, y] = squarePerimeter(slot / total, FRAME_HALF[f])
      shell[i3 + 0] = x + (random() - 0.5) * 0.05
      shell[i3 + 1] = y + (random() - 0.5) * 0.05
      shell[i3 + 2] = FRAME_Z[f] + (random() - 0.5) * 0.09
    } else if (n < railsEnd) {
      // Rails crossing the whole assembly, each on its own plane.
      const k = n - framesEnd
      const b = k % RAIL_COUNT
      const slot = Math.floor(k / RAIL_COUNT)
      const total = Math.max(Math.ceil((railsEnd - framesEnd) / RAIL_COUNT), 1)
      shell[i3 + 0] = (slot / total - 0.5) * 6.4
      shell[i3 + 1] = (b - (RAIL_COUNT - 1) / 2) * 1.12 + (random() - 0.5) * 0.05
      shell[i3 + 2] = ((b * 0.41) % 1 - 0.5) * 2.7
    } else if (n < arcsEnd) {
      // Two open arcs — rings read as orbits, arcs read as instrumentation.
      const k = n - railsEnd
      const a = k % ARC_RADIUS.length
      const slot = Math.floor(k / ARC_RADIUS.length)
      const total = Math.max(Math.ceil((arcsEnd - railsEnd) / ARC_RADIUS.length), 1)
      const angle = (slot / total) * TAU * 0.78 + a * 1.9
      const r = ARC_RADIUS[a] + (random() - 0.5) * 0.04
      const tilt = ARC_TILT[a]
      shell[i3 + 0] = Math.cos(angle) * r
      shell[i3 + 1] = Math.sin(angle) * r * Math.cos(tilt)
      shell[i3 + 2] = Math.sin(angle) * r * Math.sin(tilt)
    } else if (n < ticksEnd) {
      // Measurement ticks stepping outward from the outer frame.
      const k = n - arcsEnd
      const tick = Math.floor(k / TICK_STEPS)
      const stepOut = (k % TICK_STEPS) / (TICK_STEPS - 1)
      const angle = tick * 0.2094 // ~12 degrees
      const r = TICK_RADIUS + stepOut * 0.34
      shell[i3 + 0] = Math.cos(angle) * r
      shell[i3 + 1] = Math.sin(angle) * r
      shell[i3 + 2] = (random() - 0.5) * 0.16
    } else {
      // A little loose material so the volume does not end on a hard edge.
      const r = 3.3 + Math.pow(random(), 0.7) * 1.9
      const angle = random() * TAU
      shell[i3 + 0] = Math.cos(angle) * r
      shell[i3 + 1] = Math.sin(angle) * r * 0.8
      shell[i3 + 2] = (random() - 0.5) * 3.2
    }

    // --- C: a dispersed constellation ----------------------------------
    const ring = Math.sqrt(random()) * 8.5
    const angle = random() * TAU
    constellation[i3 + 0] = Math.cos(angle) * ring
    constellation[i3 + 1] = Math.sin(angle) * ring * 0.42 + (random() - 0.5) * 1.2
    constellation[i3 + 2] = (random() - 0.5) * 7

    seeds[i3 + 0] = random()
    seeds[i3 + 1] = random()
    seeds[i3 + 2] = random()

    // Larger scale doubles as the "this one is the amber core" flag the
    // lattice fragment shader tests against. Machined parts want a tighter
    // size range than a particle cloud does.
    scales[i] = isCore ? 1.2 + random() * 0.22 : 0.52 + random() * 0.3
  }

  return { mark, shell, constellation, seeds, scales }
}

export type FieldAttributes = {
  positions: Float32Array
  seeds: Float32Array
  scales: Float32Array
  tints: Float32Array
}

/** Particles fill a slab in front of and behind the core. */
export function buildField(count: number): FieldAttributes {
  const random = makeRandom(0x5eed)
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count * 3)
  const scales = new Float32Array(count)
  const tints = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const radius = 5 + Math.pow(random(), 0.6) * 15
    const angle = random() * TAU
    positions[i3 + 0] = Math.cos(angle) * radius
    positions[i3 + 1] = (random() - 0.5) * 22
    positions[i3 + 2] = Math.sin(angle) * radius * 0.5 - 4

    seeds[i3 + 0] = random()
    seeds[i3 + 1] = random()
    seeds[i3 + 2] = random()

    scales[i] = 0.3 + Math.pow(random(), 2.6) * 1.25
    tints[i] = random()
  }

  return { positions, seeds, scales, tints }
}
