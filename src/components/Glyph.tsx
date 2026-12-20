import { motion } from 'framer-motion'
import type { Capability } from '../data/capabilities'
import { useReducedMotion } from '../lib/useReducedMotion'

type GlyphProps = { kind: Capability['glyph']; active: boolean }

const stroke = { stroke: 'currentColor', fill: 'none', strokeWidth: 1, vectorEffect: 'non-scaling-stroke' as const }

function spin(duration: number, reverse = false) {
  return {
    animate: { rotate: reverse ? -360 : 360 },
    transition: { duration, repeat: Infinity, ease: 'linear' as const },
  }
}

/**
 * Procedural line glyphs — one per capability, drawn rather than illustrated,
 * so they sit in the same visual language as the WebGL scenes.
 */
export function Glyph({ kind, active }: GlyphProps) {
  const reducedMotion = useReducedMotion()
  const motionProps = (duration: number, reverse = false) =>
    reducedMotion || !active ? {} : spin(duration, reverse)

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={`h-full w-full transition-colors duration-700 ${
        active ? 'text-signal' : 'text-content/30'
      }`}
    >
      {kind === 'lattice' && (
        <g {...stroke}>
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => (
              <motion.rect
                key={`${row}-${col}`}
                x={24 + col * 26}
                y={24 + row * 26}
                width="18"
                height="18"
                rx="3"
                initial={false}
                animate={
                  reducedMotion
                    ? {}
                    : { opacity: active ? [0.25, 1, 0.25] : 0.4 }
                }
                transition={{
                  duration: 2.6,
                  repeat: Infinity,
                  delay: (row * 3 + col) * 0.12,
                  ease: 'easeInOut',
                }}
              />
            )),
          )}
        </g>
      )}

      {kind === 'flow' && (
        <g {...stroke}>
          {[0, 1, 2, 3].map((i) => (
            <motion.path
              key={i}
              d={`M14 ${34 + i * 17} H66 a10 10 0 0 1 10 10 v0 a10 10 0 0 0 10 10 H106`}
              initial={false}
              animate={reducedMotion ? {} : { pathLength: active ? [0, 1] : 1, opacity: active ? 1 : 0.45 }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.18, ease: 'easeInOut' }}
            />
          ))}
        </g>
      )}

      {kind === 'neural' && (
        <g {...stroke}>
          {[[26, 36], [26, 60], [26, 84], [60, 48], [60, 72], [94, 60]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="4.5" />
              {x < 94 && (
                <motion.line
                  x1={x + 5}
                  y1={y}
                  x2={x + 29}
                  y2={x === 26 ? (i < 2 ? 48 : 72) : 60}
                  initial={false}
                  animate={reducedMotion ? {} : { opacity: active ? [0.2, 1, 0.2] : 0.35 }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.15 }}
                />
              )}
            </g>
          ))}
        </g>
      )}

      {kind === 'orbit' && (
        <g {...stroke}>
          <circle cx="60" cy="60" r="9" />
          {[22, 34, 46].map((r, i) => (
            <motion.ellipse
              key={r}
              cx="60"
              cy="60"
              rx={r}
              ry={r * 0.44}
              transform={`rotate(${i * 60} 60 60)`}
              style={{ transformOrigin: '60px 60px' }}
              {...motionProps(14 + i * 6, i % 2 === 1)}
            />
          ))}
        </g>
      )}

      {kind === 'prism' && (
        <g {...stroke}>
          <motion.g style={{ transformOrigin: '60px 60px' }} {...motionProps(22)}>
            <polygon points="60,18 100,84 20,84" />
            <polygon points="60,34 86,78 34,78" />
          </motion.g>
          {[0, 1, 2].map((i) => (
            <motion.line
              key={i}
              x1="18"
              y1={54 + i * 6}
              x2="46"
              y2={54 + i * 6}
              initial={false}
              animate={reducedMotion ? {} : { x1: active ? [10, 18] : 18, opacity: active ? [0.2, 1, 0.2] : 0.4 }}
              transition={{ duration: 1.9, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </g>
      )}

      {kind === 'compass' && (
        <g {...stroke}>
          <circle cx="60" cy="60" r="38" />
          <circle cx="60" cy="60" r="3" />
          <motion.g style={{ transformOrigin: '60px 60px' }} {...motionProps(9)}>
            <path d="M60 24 l7 30 -7 10 -7 -10z" />
          </motion.g>
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="14"
              x2="60"
              y2="22"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
        </g>
      )}
    </svg>
  )
}
