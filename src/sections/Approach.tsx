import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SectionHeader } from '../components/Ui'
import { phases } from '../data/approach'

gsap.registerPlugin(ScrollTrigger)

/**
 * Section E. On a wide screen the section pins and the five phases travel
 * horizontally under a progress line. Below that — and whenever reduced
 * motion is requested — the same markup reads as a plain vertical list.
 */
export function Approach() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLOListElement>(null)
  const lineRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => Math.max(track.scrollWidth - window.innerWidth + 96, 0)

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance() + window.innerHeight * 0.4}`,
          pin: true,
          scrub: 1.1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      })

      const line = gsap.fromTo(
        lineRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            scrub: 1.1,
          },
        },
      )

      // Cards lift as they reach the middle of the viewport.
      const cards = gsap.utils.toArray<HTMLElement>('[data-phase-body]')
      const lifts = cards.map((card) =>
        gsap.fromTo(
          card,
          { y: 48, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              containerAnimation: tween,
              start: 'left 88%',
              end: 'left 52%',
              scrub: 0.9,
            },
          },
        ),
      )

      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
        line.scrollTrigger?.kill()
        line.kill()
        lifts.forEach((lift) => {
          lift.scrollTrigger?.kill()
          lift.kill()
        })
        gsap.set([track, ...cards], { clearProps: 'all' })
      }
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      id="approach"
      aria-label="Our approach"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-line bg-base py-[clamp(6rem,14vh,10rem)] lg:py-0"
    >
      <div className="lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-20">
        <div className="shell">
          <SectionHeader
            eyebrow="Our approach"
            title="From ambitious ideas to engineered reality."
            lead="Five phases. The work moves forward through them, and keeps moving after launch."
            align="between"
          />
        </div>

        <div className="relative mt-14 lg:mt-20">
          {/* connecting line */}
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-5 hidden h-px bg-content/10 lg:block"
          >
            <span
              ref={lineRef}
              className="block h-full origin-left bg-linear-to-r from-signal via-accent to-brand"
            />
          </div>

          <ol
            ref={trackRef}
            className="flex flex-col gap-6 px-[clamp(1.25rem,4vw,4.5rem)] lg:w-max lg:flex-row lg:items-start lg:gap-10 lg:pr-[22vw]"
          >
            {phases.map((phase) => (
              <li
                key={phase.index}
                data-phase-card
                className="group relative flex flex-col lg:w-[22rem] lg:shrink-0"
              >
                <div className="flex items-center gap-5">
                  <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-base font-display text-[0.6875rem] tabular-nums text-signal">
                    {phase.index}
                  </span>
                  <span className="h-px flex-1 bg-content/10 lg:hidden" />
                </div>

                <div
                  data-phase-body
                  className="mt-7 rounded-2xl border border-line bg-linear-to-b from-content/4 to-transparent p-7 transition-colors duration-600 group-hover:border-signal/30"
                >
                  <h3 className="font-display text-[clamp(1.5rem,2.6vw,2.125rem)] text-content">
                    {phase.title}
                  </h3>
                  <p className="mt-4 text-[0.9375rem] leading-[1.7] text-muted">{phase.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
