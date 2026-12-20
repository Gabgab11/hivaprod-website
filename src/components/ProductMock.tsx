import { AnimatePresence, motion } from 'framer-motion'
import type { ProjectScreen } from '../data/projects'

const EASE = [0.16, 1, 0.3, 1] as const

function Chrome({ screen }: { screen: ProjectScreen }) {
  if (screen.frame === 'mobile') {
    return (
      <div className="flex items-center justify-between px-5 pt-3 pb-1 text-[0.625rem] text-mute">
        <span className="tabular-nums">9:41</span>
        <span className="font-display text-chalk/80">{screen.chrome}</span>
        <span className="flex gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-chalk/30" />
          <span className="h-1.5 w-1.5 rounded-full bg-chalk/30" />
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 border-b border-hairline px-4 py-3">
      <span className="flex gap-1.5">
        {['bg-chalk/20', 'bg-chalk/20', 'bg-chalk/20'].map((tone, index) => (
          <span key={index} className={`h-2 w-2 rounded-full ${tone}`} />
        ))}
      </span>
      <span className="flex-1 truncate rounded-md bg-chalk/6 px-3 py-1 text-[0.6875rem] text-mute">
        {screen.chrome}
      </span>
    </div>
  )
}

function ScreenBody({ screen }: { screen: ProjectScreen }) {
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
      <p className="font-display text-[1.0625rem] leading-tight text-chalk sm:text-[1.1875rem]">
        {screen.heading}
      </p>
      <p className="mt-1.5 text-[0.75rem] leading-relaxed text-mute">{screen.sub}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {screen.chips.map((chip, index) => (
          <motion.span
            key={chip}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 + index * 0.05, ease: EASE }}
            className={`rounded-full px-2.5 py-1 text-[0.625rem] font-500 ${
              index === 0
                ? 'bg-chalk text-ink'
                : 'border border-hairline text-mute'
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
            className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 ${
              stacked ? '' : 'justify-between'
            } ${row.accent ? 'border-amber/35 bg-amber/8' : 'border-hairline bg-chalk/3'}`}
          >
            <span
              className={`h-6 w-6 shrink-0 rounded-md ${
                row.accent ? 'bg-amber/70' : 'bg-linear-to-br from-blue/60 to-cyan/30'
              }`}
            />
            {stacked ? (
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.75rem] text-chalk/90">{row.title}</span>
                <span className="block truncate text-[0.625rem] text-mute">{row.meta}</span>
              </span>
            ) : (
              <>
                <span className="min-w-0 flex-1 truncate text-[0.75rem] text-chalk/90">
                  {row.title}
                </span>
                <span className="shrink-0 text-[0.625rem] text-mute">{row.meta}</span>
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
  className = '',
}: {
  screen: ProjectScreen
  className?: string
}) {
  const isMobile = screen.frame === 'mobile'

  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden border border-hairline bg-ink/92 backdrop-blur-xl ${
        isMobile ? 'rounded-[1.75rem] shadow-glow-blue' : 'rounded-xl shadow-glow-blue'
      } ${className}`}
    >
      <Chrome screen={screen} />
      <AnimatePresence mode="wait">
        <ScreenBody screen={screen} />
      </AnimatePresence>
    </div>
  )
}
