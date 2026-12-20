/**
 * Point clouds the lattice morphs between. All three return the same number
 * of points in the same order, so instance i has a target in each formation.
 */

const TAU = Math.PI * 2
const GOLDEN = Math.PI * (3 - Math.sqrt(5))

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

  // Core cubes are picked on a stride rather than a prefix, so in the shell
  // formation (where index maps to latitude) the amber is scattered through
  // the whole sphere instead of pooling at one pole.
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

  let limbIndex = 0
  let coreIndex = 0

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const isCore = i % CORE_STRIDE === 0

    // --- A: the Hivaprod mark -----------------------------------------
    if (isCore) {
      const n = coreIndex++
      const extent = CELL * 0.6
      const step = extent / coreSide
      const gx = n % coreSide
      const gy = Math.floor(n / coreSide) % coreSide
      const gz = Math.floor(n / (coreSide * coreSide)) % LAYERS
      mark[i3 + 0] = (gx + 0.5) * step - extent / 2 + (random() - 0.5) * step * 0.4
      mark[i3 + 1] = (gy + 0.5) * step - extent / 2 + (random() - 0.5) * step * 0.4
      mark[i3 + 2] = (gz / (LAYERS - 1) - 0.5) * DEPTH * 0.7
    } else {
      const n = limbIndex++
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

    // --- B: a spherical shell ------------------------------------------
    const t = i / Math.max(count - 1, 1)
    const y = 1 - t * 2
    const r = Math.sqrt(Math.max(1 - y * y, 0))
    const theta = GOLDEN * i
    const radius = 2.55 + (random() - 0.5) * 0.26
    shell[i3 + 0] = Math.cos(theta) * r * radius
    shell[i3 + 1] = y * radius
    shell[i3 + 2] = Math.sin(theta) * r * radius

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
    // lattice fragment shader tests against.
    scales[i] = isCore ? 1.2 + random() * 0.22 : 0.45 + random() * 0.45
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
