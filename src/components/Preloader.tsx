import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Logo } from './Logo'
import { useReducedMotion } from '../lib/useReducedMotion'

const MIN_DURATION = 1100

/**
 * Intro sequence. The counter tracks real readiness — fonts resolved and the
 * window load event — with a floor so it never flickers past too fast to read.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [hidden, setHidden] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) {
      setHidden(true)
      onDone()
      return
    }

    document.documentElement.style.overflow = 'hidden'
    const started = performance.now()
    let frame = 0
    let ready = false

    const readiness = Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener('load', resolve, { once: true })),
    ])
    readiness.then(() => {
      ready = true
    })

    const tick = () => {
      const elapsed = performance.now() - started
      // Ease toward 90% on time alone; the last 10% waits on real readiness.
      const timed = Math.min(elapsed / MIN_DURATION, 1) * 90
      const target = ready && elapsed >= MIN_DURATION ? 100 : timed
      setProgress((current) => {
        const next = current + (target - current) * 0.12
        return next > 99.4 ? 100 : next
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [onDone, reducedMotion])

  useEffect(() => {
    if (progress < 100 || hidden || reducedMotion) return

    const root = rootRef.current
    if (!root) return

    const timeline = gsap.timeline({
      onComplete: () => {
        setHidden(true)
      },
    })
    timeline
      .to(barRef.current, { scaleX: 1, duration: 0.35, ease: 'power2.out' })
      .to('[data-preloader-fade]', { opacity: 0, y: -14, duration: 0.5, ease: 'power2.in' }, '-=0.1')
      .to(root, {
        yPercent: -100,
        duration: 1.15,
        ease: 'expo.inOut',
        onStart: () => {
          /*
           * Release the page and start the hero as the curtain begins to
           * lift, not after. The headline is then already in motion when it
           * is uncovered, which is what removes the beat of dead air.
           */
          document.documentElement.style.overflow = ''
          onDone()
        },
      }, '-=0.15')

    return () => {
      timeline.kill()
    }
  }, [progress, hidden, onDone, reducedMotion])

  if (hidden) return null

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading Hivaprod Technologies"
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-base px-6 py-8 sm:px-10 sm:py-12"
    >
      <div data-preloader-fade className="flex items-center justify-between">
        <Logo className="text-content" />
        <span className="eyebrow">Technology &amp; digital innovation</span>
      </div>

      <div data-preloader-fade className="flex items-end justify-between gap-8">
        <p className="max-w-md font-display text-[clamp(1.75rem,5vw,3.25rem)] leading-[0.95] text-content">
          We engineer
          <br />
          what&rsquo;s next.
        </p>
        <span className="font-display text-[clamp(2.5rem,9vw,6rem)] leading-none tabular-nums text-content/85">
          {String(Math.round(progress)).padStart(3, '0')}
        </span>
      </div>

      <div className="relative h-px w-full bg-content/12">
        <div
          ref={barRef}
          className="absolute inset-y-0 left-0 w-full origin-left bg-linear-to-r from-accent to-signal"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>
    </div>
  )
}
