import { motion, useReducedMotion as useFramerReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { SectionHeader } from '../components/Ui'
import { FadeUp, Reveal } from '../components/Reveal'
import { Magnetic } from '../components/Magnetic'
import { ProductMock } from '../components/ProductMock'
import { projects, type Project } from '../data/projects'

const EASE = [0.16, 1, 0.3, 1] as const
const AUTOPLAY_MS = 4200

function Wordmark({ project }: { project: Project }) {
  if (!project.wordmarkAccentLast) {
    return <span className="font-display">{project.name}</span>
  }
  const head = project.name.slice(0, -1)
  const tail = project.name.slice(-1)
  return (
    <span className="font-display">
      {head}
      <span className="text-amber">{tail}</span>
    </span>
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
  const stageY = useTransform(scrollYProgress, [0, 1], [34, -34])
  const phoneY = useTransform(scrollYProgress, [0, 1], [72, -72])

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
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-hairline px-3 py-1.5 text-[0.6875rem] font-500 text-mute">
                <span className="h-1.5 w-1.5 rounded-full bg-amber shadow-glow-cyan" />
                {project.status}
              </span>
              <span className="text-[0.6875rem] uppercase tracking-[0.18em] text-mute">
                {project.category}
              </span>
            </div>
          </FadeUp>

          <FadeUp delay={0.06}>
            <p className="mt-8 text-[clamp(2rem,4.4vw,3.25rem)] leading-none tracking-[-0.04em]">
              <Wordmark project={project} />
            </p>
          </FadeUp>

          <Reveal
            as="h3"
            className="mt-6 max-w-[16ch] font-display text-[clamp(1.5rem,3.1vw,2.5rem)] leading-[1.05] text-chalk"
            stagger={0.035}
          >
            {project.statement}
          </Reveal>

          <FadeUp delay={0.1}>
            <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-[1.7] text-mute">
              {project.description}
            </p>
          </FadeUp>

          <FadeUp delay={0.16}>
            <ul className="mt-10 border-t border-hairline">
              {project.built.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-4 border-b border-hairline py-3.5 text-sm leading-relaxed text-chalk/75"
                >
                  <span className="mt-2 h-px w-4 shrink-0 bg-cyan/70" />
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
                className="group mt-10 inline-flex items-center gap-3 border-b border-chalk/25 pb-2 font-display text-[1.0625rem] text-chalk transition-colors duration-500 hover:border-cyan hover:text-cyan"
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
          className="relative"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -inset-y-10 rounded-[3rem] bg-[radial-gradient(60%_60%_at_60%_40%,rgba(56,107,255,0.22),transparent_70%)] blur-xl"
          />

          {/* Phone-sized screens: one frame at a time. Layering the mockups
              only works once there is room for them to overlap. */}
          <div className="sm:hidden">
            <ProductMock
              screen={active}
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
              <ProductMock screen={stageScreen} className="w-full lg:w-[85%]" />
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
              <ProductMock screen={phoneScreen} />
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
                  className={`relative overflow-hidden rounded-full border px-4 py-2 text-[0.75rem] font-500 transition-colors duration-500 ${
                    selected
                      ? 'border-cyan/50 text-chalk'
                      : 'border-hairline text-mute hover:text-chalk'
                  }`}
                >
                  {selected && !reducedMotion && !paused && (
                    <motion.span
                      key={`${screen.id}-${index}`}
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 bg-cyan/12"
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
      className="relative border-t border-hairline bg-linear-to-b from-navy/55 to-ink py-[clamp(6rem,14vh,10rem)]"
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
          <div className="flex flex-col gap-6 rounded-2xl border border-dashed border-chalk/12 px-8 py-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="eyebrow">Next</p>
              <p className="mt-3 font-display text-[1.375rem] text-chalk/70">
                The next product is in engineering.
              </p>
            </div>
            <p className="max-w-[34ch] text-sm leading-relaxed text-mute">
              We build our own products alongside client work. When the next one is ready,
              it will appear here.
            </p>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
