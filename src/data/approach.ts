export type Phase = {
  index: string
  title: string
  body: string
}

export const phases: readonly Phase[] = [
  {
    index: '01',
    title: 'Discover',
    body: 'Understand the business, the problem, and the opportunity.',
  },
  {
    index: '02',
    title: 'Architect',
    body: 'Design the right technical foundation and product experience.',
  },
  {
    index: '03',
    title: 'Engineer',
    body: 'Build scalable, reliable, and intelligent solutions.',
  },
  {
    index: '04',
    title: 'Launch',
    body: 'Deploy, optimize, and deliver measurable value.',
  },
  {
    index: '05',
    title: 'Evolve',
    body: 'Continuously improve and scale with changing needs.',
  },
]

export const principles = [
  {
    title: 'We think beyond requirements.',
    body: 'A brief describes a symptom. We go looking for the problem underneath it before anyone writes code.',
  },
  {
    title: 'We build for scale.',
    body: 'The version that works for a hundred people and the version that works for a hundred thousand are different systems. We design for the second one.',
  },
  {
    title: 'We prioritise engineering excellence.',
    body: 'Readable systems, honest boundaries, and tests that mean something. Quality is cheaper than the alternative.',
  },
  {
    title: 'We care about the people using what we build.',
    body: 'Someone on the other side of the screen is trying to get something done. Every decision answers to them.',
  },
  {
    title: 'We approach every challenge with curiosity and ownership.',
    body: 'We ask better questions, and we stay with a problem until it is actually solved.',
  },
] as const
