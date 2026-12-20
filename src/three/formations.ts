/** Attributes for the drifting particle field behind the closing structure. */

const TAU = Math.PI * 2

export type FieldAttributes = {
  positions: Float32Array
  seeds: Float32Array
  scales: Float32Array
  tints: Float32Array
}

/** Deterministic PRNG so the composition is identical on every load. */
function makeRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Particles fill a slab in front of and behind the structure. */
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
