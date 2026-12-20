/**
 * The footer's ground: a full-bleed general arrangement plan of the tower
 * that assembles in the closing section. Same building, drawn flat — column
 * grid, setback plates, core, dimension strings and a north point.
 *
 * It is one inline SVG rather than an image so it inherits the theme tokens
 * and stays crisp at any width. Nothing here is decorative noise: every mark
 * is a thing a real plan carries.
 */

const COLS = 11
const ROWS = 6
const GRID_X0 = 150
const GRID_Y0 = 120
const PITCH_X = 128
const PITCH_Y = 96

const LETTERS = 'ABCDEFGHJK'

const gx = (i: number) => GRID_X0 + i * PITCH_X
const gy = (j: number) => GRID_Y0 + j * PITCH_Y

/** The three setback plates of the tower, in plan. */
const PLATES = [
  { x0: 1, x1: 8, y0: 0, y1: 5, label: 'LEVEL 01–13' },
  { x0: 2, x1: 7, y0: 1, y1: 4, label: 'LEVEL 14–22' },
  { x0: 3, x1: 6, y0: 2, y1: 4, label: 'LEVEL 23–30' },
]

function DimensionString({
  y,
  from,
  to,
  label,
}: {
  y: number
  from: number
  to: number
  label: string
}) {
  return (
    <g className="plan-dim">
      <line x1={gx(from)} y1={y} x2={gx(to)} y2={y} />
      <line x1={gx(from)} y1={y - 7} x2={gx(from)} y2={y + 7} />
      <line x1={gx(to)} y1={y - 7} x2={gx(to)} y2={y + 7} />
      <text x={(gx(from) + gx(to)) / 2} y={y - 10} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

export function PlanDrawing() {
  // Padding so the grid bubbles and dimension strings are inside the sheet.
  const width = gx(COLS - 1) + GRID_X0
  const height = gy(ROWS - 1) + GRID_Y0 + 40

  return (
    <svg
      aria-hidden="true"
      className="plan-drawing"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMin slice"
      role="presentation"
    >
      <defs>
        <pattern id="plan-hatch" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M0 8 L8 0" className="plan-hatch-line" />
        </pattern>
      </defs>

      {/* Column grid, with its reference bubbles. */}
      <g className="plan-grid">
        {Array.from({ length: COLS }, (_, i) => (
          <line key={`v${i}`} x1={gx(i)} y1={gy(0) - 54} x2={gx(i)} y2={gy(ROWS - 1) + 54} />
        ))}
        {Array.from({ length: ROWS }, (_, j) => (
          <line key={`h${j}`} x1={gx(0) - 54} y1={gy(j)} x2={gx(COLS - 1) + 54} y2={gy(j)} />
        ))}
      </g>

      <g className="plan-bubble">
        {Array.from({ length: COLS }, (_, i) => (
          <g key={`bv${i}`}>
            <circle cx={gx(i)} cy={gy(0) - 76} r="15" />
            <text x={gx(i)} y={gy(0) - 71} textAnchor="middle">
              {i + 1}
            </text>
          </g>
        ))}
        {Array.from({ length: ROWS }, (_, j) => (
          <g key={`bh${j}`}>
            <circle cx={gx(0) - 76} cy={gy(j)} r="15" />
            <text x={gx(0) - 76} y={gy(j) + 5} textAnchor="middle">
              {LETTERS[j]}
            </text>
          </g>
        ))}
      </g>

      {/* Columns on every grid intersection inside the lowest plate. */}
      <g className="plan-column">
        {Array.from({ length: COLS }, (_, i) =>
          Array.from({ length: ROWS }, (_, j) =>
            i >= PLATES[0].x0 && i <= PLATES[0].x1 && j >= PLATES[0].y0 && j <= PLATES[0].y1 ? (
              <rect key={`c${i}-${j}`} x={gx(i) - 7} y={gy(j) - 7} width="14" height="14" />
            ) : null,
          ),
        )}
      </g>

      {/* Setback plates, outermost first. */}
      {PLATES.map((plate, index) => (
        <g key={plate.label} className={index === 0 ? 'plan-plate plan-plate-primary' : 'plan-plate'}>
          <rect
            x={gx(plate.x0)}
            y={gy(plate.y0)}
            width={gx(plate.x1) - gx(plate.x0)}
            height={gy(plate.y1) - gy(plate.y0)}
          />
          <text x={gx(plate.x0) + 12} y={gy(plate.y0) + 24}>
            {plate.label}
          </text>
        </g>
      ))}

      {/* Service core: stair, lift bank, risers. */}
      <g className="plan-core">
        <rect
          x={gx(4)}
          y={gy(2)}
          width={gx(5) - gx(4)}
          height={gy(3) - gy(2)}
          fill="url(#plan-hatch)"
        />
        <rect x={gx(4)} y={gy(2)} width={gx(5) - gx(4)} height={gy(3) - gy(2)} />
        <line x1={gx(4)} y1={gy(2) + 32} x2={gx(5)} y2={gy(2) + 32} />
        <line x1={gx(4)} y1={gy(2) + 64} x2={gx(5)} y2={gy(2) + 64} />
        <text x={gx(4) + 10} y={gy(2) - 10}>
          CORE
        </text>
      </g>

      {/* Entry, with its swing. */}
      <g className="plan-detail">
        <path
          d={`M ${gx(1)} ${gy(5)} h 46 a 46 46 0 0 0 46 -46`}
        />
        <line x1={gx(1)} y1={gy(5)} x2={gx(1) + 46} y2={gy(5)} />
        <text x={gx(1) + 8} y={gy(5) + 26}>
          ENTRY
        </text>
      </g>

      {/* Dimension strings. */}
      <DimensionString y={gy(ROWS - 1) + 92} from={1} to={8} label="GRID 1–8" />
      <DimensionString y={gy(ROWS - 1) + 124} from={3} to={6} label="CORE ZONE" />

      {/* North point. */}
      <g className="plan-north" transform={`translate(${gx(COLS - 1) + 36} ${gy(0) - 20})`}>
        <circle cx="0" cy="0" r="26" />
        <path d="M0 -20 L7 8 L0 2 L-7 8 Z" />
        <text x="0" y="46" textAnchor="middle">
          N
        </text>
      </g>
    </svg>
  )
}
