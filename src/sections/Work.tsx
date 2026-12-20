import {
  motion,
  useReducedMotion as useFramerReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { SectionHeader } from '../components/Ui'
import { FadeUp, Reveal } from '../components/Reveal'
import { Magnetic } from '../components/Magnetic'
import { ProductMock } from '../components/ProductMock'
import { GventzMark } from '../components/GventzMark'
import { EventTicket } from '../components/EventTicket'
import { projects, type Project } from '../data/projects'
import { EASE_OUT_EXPO as EASE } from '../lib/motion'
const AUTOPLAY_MS = 4200

/** A project is set in its own type, not ours. */
function Wordmark({ project }: { project: Project }) {
  if (project.brand === 'gventz') return <GventzMark />
  return (
    <span className="font-display text-[clamp(2rem,4.4vw,3.25rem)] leading-none tracking-[-0.04em]">
      {project.name}
    </span>
  )
}

/**
 * Decorative event cards, drawn in G-ventZ's own card shapes and tones.
 * Purely atmospheric, so they are hidden from assistive tech via the stage.
 */
function TicketCluster({ project }: { project: Project }) {
  if (!project.tickets?.length) return null
  const [a, b, c] = project.tickets

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
      {a && (
        <EventTicket
          spec={a}
          className="absolute -left-40 top-2 w-[9.5rem] -rotate-6 drop-shadow-xl"
        />
      )}
      {b && (
        <EventTicket
          spec={b}
          className="absolute bottom-20 left-10 w-[8.5rem] rotate-3 drop-shadow-xl"
        />
      )}
      {c && (
        <EventTicket
          spec={c}
          className="absolute -right-4 top-10 w-[5rem] rotate-12 drop-shadow-xl"
        />
      )}
    </div>
  )
}

function CaseStudy({ project }: { project: Project }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useFramerReducedMotion()

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  })
  /*
   * Spring the raw progress before mapping it. Scroll arrives in discrete
   * jumps; springing it first is what turns the parallax from stepped into
   * continuous, and it costs one extra motion value.
   */
  const progress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.6,
    restDelta: 0.0005,
  })
  const stageY = useTransform(progress, [0, 1], [34, -34])
  const phoneY = useTransform(progress, [0, 1], [72, -72])

  useEffect(() => {
    if (paused || reducedMotion) return
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % project.screens.length),
      AUTOPLAY_MS,
    )
    return () => window.clearInterval(timer)
  }, [paused, project.screens.length, reducedMotion])

  const active = project.screens[index]

  /*
   * The stage always shows a desktop frame with a phone floating over it.
   * Selecting a phone screen swaps what the phone shows and leaves the last
   * desktop screen behind it, so the composition never collapses to a single
   * small frame mid-tour.
   */
  const browserScreens = project.screens.filter((screen) => screen.frame === 'browser')
  const mobileScreens = project.screens.filter((screen) => screen.frame === 'mobile')
  const lastBrowser = useRef(browserScreens[0] ?? project.screens[0])
  const lastMobile = useRef(mobileScreens[0] ?? project.screens[0])

  if (active.frame === 'browser') lastBrowser.current = active
  else lastMobile.current = active

  const stageScreen = lastBrowser.current
  const phoneScreen = lastMobile.current

  return (
    <article className="relative">
      <div className="grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-20">
        {/* ---- the story ---------------------------------------------- */}
        <div>
          <FadeUp>
            <div className={`flex flex-wrap items-center gap-3 ${project.brand === 'gventz' ? 'gv' : ''}`}>
              <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[0.6875rem] font-500 text-muted">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    background:
                      project.brand === 'gventz' ? 'var(--gv-accent)' : 'var(--color-brand)',
                  }}
                />
                {project.status}
              </span>
              <span className="text-[0.6875rem] uppercase tracking-[0.18em] text-muted">
                {project.category}
              </span>
            </div>
          </FadeUp>

          <FadeUp delay={0.06}>
            <p className={`mt-8 ${project.brand === 'gventz' ? 'gv' : ''}`}>
              <Wordmark project={project} />
            </p>
          </FadeUp>

          <Reveal
            as="h3"
            className="mt-6 max-w-[16ch] font-display text-[clamp(1.5rem,3.1vw,2.5rem)] leading-[1.05] text-content"
            stagger={0.035}
          >
            {project.statement}
          </Reveal>

          <FadeUp delay={0.1}>
            <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-[1.7] text-muted">
              {project.description}
            </p>
          </FadeUp>

          <FadeUp delay={0.16}>
            <ul className="mt-10 border-t border-line">
              {project.built.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-4 border-b border-line py-3.5 text-sm leading-relaxed text-content/75"
                >
                  <span className="mt-2 h-px w-4 shrink-0 bg-signal/70" />
                  {item}
                </li>
              ))}
            </ul>
          </FadeUp>

          <FadeUp delay={0.2}>
            <Magnetic strength={10}>
              <a
                href={project.href}
                target="_blank"
                rel="noreferrer"
                data-cursor="hover"
                className="group mt-10 inline-flex items-center gap-3 border-b border-content/25 pb-2 font-display text-[1.0625rem] text-content transition-colors duration-500 hover:border-signal hover:text-signal"
              >
                Visit the live product
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true"
                  className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                  <path d="M3 11 11 3M4.5 3H11v6.5" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Magnetic>
          </FadeUp>
        </div>

        {/* ---- the stage ---------------------------------------------- */}
        <div
          ref={stageRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className={`relative ${project.brand === 'gventz' ? 'gv' : ''}`}
        >
          <div
            aria-hidden="true"
            className="stage-halo pointer-events-none absolute inset-x-0 -inset-y-10 rounded-[3rem] blur-xl"
          />
          <TicketCluster project={project} />

          {/* Phone-sized screens: one frame at a time. Layering the mockups
              only works once there is room for them to overlap. */}
          <div className="sm:hidden">
            <ProductMock
              screen={active}
              brand={project.brand}
              className={active.frame === 'mobile' ? 'mx-auto w-[15rem]' : 'w-full'}
            />
          </div>

          <div className="hidden sm:block">
            <motion.div
              style={reducedMotion ? undefined : { y: stageY }}
              className={`relative transition-opacity duration-500 ${
                active.frame === 'mobile' ? 'opacity-55' : 'opacity-100'
              }`}
            >
              <ProductMock screen={stageScreen} brand={project.brand} className="w-full lg:w-[85%]" />
            </motion.div>

            <motion.div
              style={reducedMotion ? undefined : { y: phoneY }}
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
              className={`absolute -bottom-24 right-0 w-[12rem] transition-transform duration-700 ease-[var(--ease-out-expo)] lg:-right-6 ${
                active.frame === 'mobile' ? 'scale-110' : 'scale-100'
              }`}
            >
              <ProductMock screen={phoneScreen} brand={project.brand} />
            </motion.div>
          </div>

          {/* ---- screen switcher ------------------------------------- */}
          <div
            role="tablist"
            aria-label={`${project.name} screens`}
            className="relative z-10 mt-8 flex flex-wrap gap-2 sm:mt-32"
          >
            {project.screens.map((screen, screenIndex) => {
              const selected = screenIndex === index
              return (
                <button
                  key={screen.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setIndex(screenIndex)}
                  data-cursor="hover"
                  className={`relative overflow-hidden rounded-full border px-4 py-2 text-[0.75rem] font-500 transition-colors duration-[var(--dur-3)] ${
                    selected
                      ? 'border-signal/50 text-content'
                      : 'border-line text-muted hover:text-content'
                  }`}
                >
                  {selected && !reducedMotion && !paused && (
                    <motion.span
                      key={`${screen.id}-${index}`}
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 bg-signal/12"
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: AUTOPLAY_MS / 1000, ease: 'linear' }}
                    />
                  )}
                  <span className="relative">{screen.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </article>
  )
}

/** Section D. Driven entirely by `projects` — append to that array to grow. */
export function Work() {
  return (
    <section
      id="work"
      aria-label="Selected work"
      className="relative border-t border-line bg-linear-to-b from-raised/55 to-base py-[clamp(6rem,14vh,10rem)]"
    >
      <div className="shell">
        <SectionHeader
          eyebrow="Selected work"
          title="Built to solve real problems."
          lead="Products we designed, engineered and run. Each one started with a problem somebody actually had."
        />

        <div className="mt-20 flex flex-col gap-32 lg:mt-28">
          {projects.map((project) => (
            <CaseStudy key={project.id} project={project} />
          ))}
        </div>

        <FadeUp className="mt-28">
          <div className="flex flex-col gap-6 rounded-2xl border border-dashed border-content/12 px-8 py-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="eyebrow">Next</p>
              <p className="mt-3 font-display text-[1.375rem] text-content/70">
                The next product is in engineering.
              </p>
            </div>
            <p className="max-w-[34ch] text-sm leading-relaxed text-muted">
              We build our own products alongside client work. When the next one is ready,
              it will appear here.
            </p>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
