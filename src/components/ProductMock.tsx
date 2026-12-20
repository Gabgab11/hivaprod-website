import { AnimatePresence, motion } from 'framer-motion'
import type { Project, ProjectScreen } from '../data/projects'
import { EASE_OUT_EXPO as EASE } from '../lib/motion'

type Brand = Project['brand']

/**
 * Class sets per brand. A G-ventZ mockup is rendered in G-ventZ's system —
 * their type, surfaces, radii and gold accent — not in a recolour of ours.
 */
const SKIN = {
  hivaprod: {
    frame: 'border border-line bg-base/92 backdrop-blur-xl glow-accent',
    browser: 'rounded-xl',
    phone: 'rounded-[1.75rem]',
    chrome: 'border-b border-line text-muted',
    url: 'bg-content/6 text-muted rounded-md',
    display: 'font-display',
    body: '',
    heading: 'text-content',
    sub: 'text-muted',
    chip: 'border border-line text-muted rounded-full',
    chipActive: 'bg-content text-base rounded-full',
    row: 'border border-line bg-content/3 rounded-lg',
    rowAccent: 'border border-brand/35 bg-brand/8 rounded-lg',
    rowTitle: 'text-content/90',
    rowMeta: 'text-muted',
    swatch: 'bg-linear-to-br from-accent/60 to-signal/30 rounded-md',
    swatchAccent: 'bg-brand/70 rounded-md',
    dot: 'bg-content/20',
  },
  gventz: {
    frame: 'gv gv-mock',
    browser: 'gv-mock-browser',
    phone: 'gv-mock-phone',
    chrome: 'gv-mock-chrome',
    url: 'gv-url',
    display: 'gv-display',
    body: '',
    heading: '',
    sub: '',
    chip: 'gv-chip',
    chipActive: 'gv-chip gv-chip-active',
    row: 'gv-row',
    rowAccent: 'gv-row gv-row-accent',
    rowTitle: '',
    rowMeta: '',
    swatch: 'gv-swatch',
    swatchAccent: 'gv-swatch gv-swatch-accent',
    dot: 'gv-swatch',
  },
} as const

function Chrome({
  screen,
  skin,
  brand,
}: {
  screen: ProjectScreen
  skin: (typeof SKIN)[Brand]
  brand: Brand
}) {
  if (screen.frame === 'mobile') {
    return (
      <div className={`flex items-center justify-between px-5 pt-3 pb-1 text-[0.625rem] ${skin.chrome} border-b-0`}>
        <span className="tabular-nums">9:41</span>
        <span className={skin.display}>
          {brand === 'gventz' ? (
            <>
              G-vent<span style={{ color: 'var(--gv-z)' }}>Z</span>
            </>
          ) : (
            screen.chrome
          )}
        </span>
        <span className="flex gap-1">
          <span className={`h-1.5 w-1.5 rounded-full ${skin.dot}`} />
          <span className={`h-1.5 w-1.5 rounded-full ${skin.dot}`} />
        </span>
      </div>
    )
  }

  return (
    <div className={`flex items-center gap-3 px-4 py-3 ${skin.chrome}`}>
      <span className="flex gap-1.5">
        {[0, 1, 2].map((index) => (
          <span key={index} className={`h-2 w-2 rounded-full ${skin.dot}`} />
        ))}
      </span>
      <span className={`flex-1 truncate px-3 py-1 text-[0.6875rem] ${skin.url}`}>
        {screen.chrome}
      </span>
    </div>
  )
}

function ScreenBody({ screen, skin }: { screen: ProjectScreen; skin: (typeof SKIN)[Brand] }) {
  // A phone frame is too narrow for title and meta on one line.
  const stacked = screen.frame === 'mobile'

  return (
    <motion.div
      key={screen.id}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="px-5 pb-6 pt-5 sm:px-6"
    >
      <p className={`text-[1.0625rem] leading-tight sm:text-[1.1875rem] ${skin.display} ${skin.heading}`}>
        {screen.heading}
      </p>
      <p className={`mt-1.5 text-[0.75rem] leading-relaxed opacity-70 ${skin.sub}`}>
        {screen.sub}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {screen.chips.map((chip, index) => (
          <motion.span
            key={chip}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 + index * 0.05, ease: EASE }}
            className={`px-2.5 py-1 text-[0.625rem] font-500 ${
              index === 0 ? skin.chipActive : skin.chip
            }`}
          >
            {chip}
          </motion.span>
        ))}
      </div>

      <ul className="mt-4 space-y-1.5">
        {screen.rows.map((row, index) => (
          <motion.li
            key={row.title}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.16 + index * 0.07, ease: EASE }}
            className={`flex items-center gap-3 px-3 py-2.5 ${stacked ? '' : 'justify-between'} ${
              row.accent ? skin.rowAccent : skin.row
            }`}
          >
            <span
              className={`h-6 w-6 shrink-0 ${row.accent ? skin.swatchAccent : skin.swatch}`}
            />
            {stacked ? (
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-[0.75rem] ${skin.rowTitle}`}>
                  {row.title}
                </span>
                <span className={`block truncate text-[0.625rem] opacity-70 ${skin.rowMeta}`}>
                  {row.meta}
                </span>
              </span>
            ) : (
              <>
                <span className={`min-w-0 flex-1 truncate text-[0.75rem] ${skin.rowTitle}`}>
                  {row.title}
                </span>
                <span className={`shrink-0 text-[0.625rem] opacity-70 ${skin.rowMeta}`}>
                  {row.meta}
                </span>
              </>
            )}
          </motion.li>
        ))}
      </ul>
    </motion.div>
  )
}

/** A browser or phone frame showing one product screen. */
export function ProductMock({
  screen,
  brand = 'hivaprod',
  className = '',
}: {
  screen: ProjectScreen
  brand?: Brand
  className?: string
}) {
  const skin = SKIN[brand]
  const isMobile = screen.frame === 'mobile'

  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden ${skin.frame} ${isMobile ? skin.phone : skin.browser} ${className}`}
    >
      <Chrome screen={screen} skin={skin} brand={brand} />
      <AnimatePresence mode="wait">
        <ScreenBody screen={screen} skin={skin} />
      </AnimatePresence>
    </div>
  )
}
