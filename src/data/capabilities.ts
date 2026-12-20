export type Capability = {
  id: string
  index: string
  title: string
  summary: string
  points: readonly string[]
  /** Which procedural glyph the card draws. */
  glyph: 'lattice' | 'flow' | 'neural' | 'orbit' | 'prism' | 'compass'
}

export const capabilities: readonly Capability[] = [
  {
    id: 'product-engineering',
    index: '01',
    title: 'Product Engineering',
    summary:
      'From the first architecture sketch to the version your customers depend on every day.',
    points: [
      'End-to-end digital product development',
      'Scalable web and mobile applications',
      'Product architecture and engineering',
    ],
    glyph: 'lattice',
  },
  {
    id: 'enterprise-solutions',
    index: '02',
    title: 'Enterprise Solutions',
    summary:
      'The unglamorous systems a business actually runs on, built to be dependable.',
    points: [
      'Business process automation',
      'Enterprise integrations',
      'Financial and operational systems',
    ],
    glyph: 'flow',
  },
  {
    id: 'artificial-intelligence',
    index: '03',
    title: 'Artificial Intelligence',
    summary:
      'Models put to work inside real products, where the output has to hold up.',
    points: ['AI-powered applications', 'Intelligent automation', 'Data-driven systems'],
    glyph: 'neural',
  },
  {
    id: 'cloud-infrastructure',
    index: '04',
    title: 'Cloud & Infrastructure',
    summary:
      'Foundations that stay quiet under load and cost what they should.',
    points: ['Cloud-native architecture', 'Distributed systems', 'Infrastructure engineering'],
    glyph: 'orbit',
  },
  {
    id: 'digital-experiences',
    index: '05',
    title: 'Digital Experiences',
    summary:
      'Interfaces with craft in them — the kind people remember having used.',
    points: ['Immersive websites', 'Interactive applications', 'Modern user experiences'],
    glyph: 'prism',
  },
  {
    id: 'technology-consulting',
    index: '06',
    title: 'Technology Consulting',
    summary:
      'A clear read on what to build, what to retire, and what to leave alone.',
    points: ['Technical strategy', 'System modernization', 'Architecture and engineering advisory'],
    glyph: 'compass',
  },
]
