import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { SectionHeader } from '../components/Ui'
import { FadeUp } from '../components/Reveal'
import { Glyph } from '../components/Glyph'
import { capabilities } from '../data/capabilities'
import { EASE_OUT_EXPO as EASE } from '../lib/motion'


/**
 * Section C. An editorial index rather than a card grid: the list drives a
 * single large preview, so attention stays on one capability at a time.
 */
export function Capabilities() {
  const [activeId, setActiveId] = useState(capabilities[0].id)
  const active = capabilities.find((item) => item.id === activeId) ?? capabilities[0]

  return (
    <section
      id="capabilities"
      aria-label="What we do"
      className="relative border-t border-line bg-base py-[clamp(6rem,14vh,10rem)]"
    >
      <div className="shell">
        <SectionHeader
          eyebrow="What we do"
          title="Technology with purpose. Engineering without limits."
          lead="Six disciplines that tend to show up together. Most things worth building need more than one of them."
        />

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          {/* ---- the index -------------------------------------------- */}
          <ul className="border-t border-line">
            {capabilities.map((capability) => {
              const isActive = capability.id === active.id
              return (
                <li key={capability.id} className="border-b border-line">
                  <button
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={`capability-${capability.id}`}
                    onMouseEnter={() => setActiveId(capability.id)}
                    onFocus={() => setActiveId(capability.id)}
                    onClick={() => setActiveId(capability.id)}
                    data-cursor="hover"
                    className="group flex w-full items-baseline gap-5 py-6 text-left sm:gap-8 sm:py-7"
                  >
                    <span
                      className={`font-display text-xs tabular-nums transition-colors duration-500 ${
                        isActive ? 'text-signal' : 'text-muted'
                      }`}
                    >
                      {capability.index}
                    </span>

                    <span className="flex-1">
                      <span
                        className={`block font-display text-[clamp(1.375rem,3vw,2.125rem)] leading-tight transition-colors duration-500 ${
                          isActive ? 'text-content' : 'text-content/55 group-hover:text-content'
                        }`}
                      >
                        {capability.title}
                      </span>

                      {/* Mobile: the detail lives inline, no preview panel. */}
                      <span className="mt-3 block text-sm leading-relaxed text-muted lg:hidden">
                        {capability.summary}
                      </span>
                      <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1 lg:hidden">
                        {capability.points.map((point) => (
                          <span key={point} className="text-xs text-muted/80">
                            {point}
                          </span>
                        ))}
                      </span>
                    </span>

                    <span
                      className={`h-px w-8 shrink-0 self-center transition-all duration-600 ease-[var(--ease-out-expo)] ${
                        isActive ? 'w-14 bg-signal' : 'bg-content/20'
                      }`}
                    />
                  </button>
                </li>
              )
            })}
          </ul>

          {/* ---- the preview ------------------------------------------- */}
          <FadeUp className="hidden lg:block">
            <div className="sticky top-28">
              <div className="relative overflow-hidden rounded-3xl border border-line bg-linear-to-b from-raised/80 to-base p-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent/12 blur-3xl"
                />

                <div className="relative h-40 w-40">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={active.id}
                      initial={{ opacity: 0, scale: 0.9, rotate: -6 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 1.06, rotate: 4 }}
                      transition={{ duration: 0.55, ease: EASE }}
                      className="absolute inset-0"
                    >
                      <Glyph kind={active.glyph} active />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    id={`capability-${active.id}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="relative mt-10"
                  >
                    <p className="text-[1.0625rem] leading-[1.65] text-content/85">
                      {active.summary}
                    </p>
                    <ul className="mt-8 space-y-0">
                      {active.points.map((point, index) => (
                        <motion.li
                          key={point}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.5, delay: 0.08 + index * 0.07, ease: EASE }}
                          className="flex items-center gap-4 border-t border-line py-3.5 text-sm text-muted"
                        >
                          <span className="h-1 w-1 shrink-0 rounded-full bg-brand" />
                          {point}
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
