import type { EventTicketSpec } from '../data/projects'

/**
 * G-ventZ renders every event as one of a small set of drawn card shapes in
 * a fixed tone palette. These are those shapes and tones, reproduced so the
 * case study carries the product's actual visual language.
 */
const SHAPES = {
  // Rounded card with the notches that make it read as a ticket.
  ticket: {
    viewBox: '0 0 236 130',
    d: 'M16,0 H220 A16,16 0 0 1 236,16 V52 A13,13 0 0 0 236,78 V114 A16,16 0 0 1 220,130 H16 A16,16 0 0 1 0,114 V78 A13,13 0 0 0 0,52 V16 A16,16 0 0 1 16,0 Z',
    title: { x: 26, y: 39, anchor: 'start', size: 28, line: 26.6 },
    meta: { x: 26, y: 114, anchor: 'start', size: 12 },
  },
  badge: {
    viewBox: '0 0 176 176',
    d: 'M88,5 L104.1,17.6 L124,13.2 L133,31.6 L152.9,36.3 L153,56.7 L168.9,69.5 L160.2,88 L168.9,106.5 L153,119.3 L152.9,139.7 L133,144.4 L124,162.8 L104.1,158.4 L88,171 L71.9,158.4 L52,162.8 L43,144.4 L23.1,139.7 L23,119.3 L7.1,106.5 L15.8,88 L7.1,69.5 L23,56.7 L23.1,36.3 L43,31.6 L52,13.2 L71.9,17.6 Z',
    title: { x: 88, y: 80, anchor: 'middle', size: 21, line: 21 },
    meta: { x: 88, y: 122, anchor: 'middle', size: 11 },
  },
  pill: {
    viewBox: '0 0 180 82',
    d: 'M41,0 H139 A41,41 0 0 1 180,41 V41 A41,41 0 0 1 139,82 H41 A41,41 0 0 1 0,41 V41 A41,41 0 0 1 41,0 Z',
    title: { x: 90, y: 36, anchor: 'middle', size: 21.5, line: 21 },
    meta: { x: 90, y: 58, anchor: 'middle', size: 12 },
  },
  folder: {
    viewBox: '0 0 226 176',
    d: 'M0,14 A14,14 0 0 1 14,0 H86.92 Q94.92,0 100.92,12 L104.92,20 H212 A14,14 0 0 1 226,34 V162 A14,14 0 0 1 212,176 H14 A14,14 0 0 1 0,162 Z',
    title: { x: 18, y: 64.2, anchor: 'start', size: 32, line: 30.4 },
    meta: { x: 18, y: 160, anchor: 'start', size: 12 },
  },
} as const

export function EventTicket({
  spec,
  className = '',
}: {
  spec: EventTicketSpec
  className?: string
}) {
  const shape = SHAPES[spec.shape]
  const lines = spec.title.split('\n')
  const fill = `var(--gv-${spec.tone})`

  return (
    <svg
      viewBox={shape.viewBox}
      role="img"
      aria-label={`${spec.title.replace('\n', ' ')} — ${spec.meta}`}
      className={className}
    >
      <path
        d={shape.d}
        fill={fill}
        stroke={spec.tone === 'paper' ? 'var(--gv-line)' : 'none'}
        strokeWidth={spec.tone === 'paper' ? 1.5 : 0}
        strokeLinejoin="round"
      />
      <text
        x={shape.title.x}
        y={shape.title.y - (lines.length - 1) * shape.title.line * 0.5}
        textAnchor={shape.title.anchor}
        fontFamily="var(--gv-display)"
        fontWeight="800"
        fontSize={shape.title.size}
        letterSpacing="-0.3"
        fill="var(--gv-ink)"
      >
        {lines.map((line, index) => (
          <tspan key={line} x={shape.title.x} dy={index === 0 ? 0 : shape.title.line}>
            {line}
          </tspan>
        ))}
      </text>
      <text
        x={shape.meta.x}
        y={shape.meta.y}
        textAnchor={shape.meta.anchor}
        fontFamily="var(--gv-sans)"
        fontWeight="600"
        fontSize={shape.meta.size}
        fill="var(--gv-ink)"
        opacity="0.72"
      >
        {spec.meta}
      </text>
    </svg>
  )
}
