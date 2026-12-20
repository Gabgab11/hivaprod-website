import { motion } from 'framer-motion'
import { useTheme, type ThemePreference } from '../lib/theme'

const OPTIONS: Array<{ value: ThemePreference; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
]

function Icon({ kind }: { kind: ThemePreference }) {
  const common = {
    width: 14,
    height: 14,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  if (kind === 'light') {
    return (
      <svg {...common} aria-hidden="true">
        <circle cx="8" cy="8" r="3.1" />
        <path d="M8 1.4v1.5M8 13.1v1.5M14.6 8h-1.5M2.9 8H1.4M12.7 3.3l-1 1M4.3 11.7l-1 1M12.7 12.7l-1-1M4.3 4.3l-1-1" />
      </svg>
    )
  }
  if (kind === 'dark') {
    return (
      <svg {...common} aria-hidden="true">
        <path d="M13.4 9.6A5.8 5.8 0 0 1 6.4 2.6a5.9 5.9 0 1 0 7 7Z" />
      </svg>
    )
  }
  return (
    <svg {...common} aria-hidden="true">
      <rect x="1.8" y="3" width="12.4" height="8.4" rx="1.4" />
      <path d="M5.6 13.8h4.8" />
    </svg>
  )
}

/**
 * Three-state control: light, system, dark. The sliding pill is a shared
 * layout animation, so switching never reads as a repaint.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { preference, setPreference } = useTheme()

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className={`relative inline-flex items-center gap-0.5 rounded-full border border-line bg-raised/60 p-0.5 backdrop-blur-xl ${className}`}
    >
      {OPTIONS.map((option) => {
        const selected = preference === option.value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${option.label} theme`}
            title={`${option.label} theme`}
            onClick={() => setPreference(option.value)}
            data-cursor="hover"
            className={`relative flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-[var(--dur-2)] ${
              selected ? 'text-content' : 'text-muted hover:text-content'
            }`}
          >
            {selected && (
              <motion.span
                layoutId="theme-pill"
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-content/10"
                transition={{ type: 'spring', stiffness: 420, damping: 36, mass: 0.7 }}
              />
            )}
            <span className="relative">
              <Icon kind={option.value} />
            </span>
          </button>
        )
      })}
    </div>
  )
}
