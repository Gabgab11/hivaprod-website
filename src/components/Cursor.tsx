import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../lib/useReducedMotion'
import { useTheme } from '../lib/theme'

/**
 * The cursor is a light source, not an outline: a soft core that tracks the
 * pointer and a wider, slower halo trailing behind it. Over anything
 * interactive the light swells and warms toward the signal colour.
 *
 * Pointer-fine only — there is nothing to light on a touch screen.
 */
export function Cursor() {
  const coreRef = useRef<HTMLDivElement>(null)
  const haloRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const reducedMotion = useReducedMotion()
  const { theme } = useTheme()

  useEffect(() => {
    if (reducedMotion) {
      setEnabled(false)
      return
    }
    setEnabled(window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  }, [reducedMotion])

  // The OS cursor is only hidden while ours is actually drawing.
  useEffect(() => {
    if (!enabled) return
    document.documentElement.dataset.cursorLight = 'on'
    return () => {
      delete document.documentElement.dataset.cursorLight
    }
  }, [enabled])

  useEffect(() => {
    const core = coreRef.current
    const halo = haloRef.current
    if (!enabled || !core || !halo) return

    gsap.set([core, halo], { xPercent: -50, yPercent: -50, opacity: 0, scale: 1 })

    /*
     * Two tracking speeds are what make it read as light with weight: the
     * core is nearly instant, the halo lags far enough to smear into a trail
     * on fast movement but settles without a visible bounce.
     */
    const coreX = gsap.quickTo(core, 'x', { duration: 0.085, ease: 'power2.out' })
    const coreY = gsap.quickTo(core, 'y', { duration: 0.085, ease: 'power2.out' })
    const haloX = gsap.quickTo(halo, 'x', { duration: 0.62, ease: 'power3.out' })
    const haloY = gsap.quickTo(halo, 'y', { duration: 0.62, ease: 'power3.out' })

    let visible = false
    let lastX = 0
    let lastY = 0
    let hot = false

    const onMove = (event: PointerEvent) => {
      if (!visible) {
        visible = true
        gsap.to([core, halo], { opacity: 1, duration: 0.45, ease: 'power2.out' })
      }

      const { clientX: x, clientY: y } = event
      coreX(x)
      coreY(y)
      haloX(x)
      haloY(y)

      // Speed stretches the halo slightly, the way a moving light would.
      const speed = Math.hypot(x - lastX, y - lastY)
      lastX = x
      lastY = y
      gsap.to(halo, {
        scale: (hot ? 1.75 : 1) + Math.min(speed / 90, 0.55),
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    const onOver = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor], a, button, input, textarea, select, [role="tab"], [role="radio"]',
      )
      const next = Boolean(target)
      if (next === hot) return
      hot = next

      gsap.to(halo, {
        scale: hot ? 1.75 : 1,
        opacity: hot ? 1 : 0.85,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(core, {
        scale: hot ? 0.55 : 1,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      core.dataset.hot = String(hot)
      halo.dataset.hot = String(hot)
    }

    const onLeave = () => {
      visible = false
      gsap.to([core, halo], { opacity: 0, duration: 0.3 })
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf([core, halo])
    }
  }, [enabled])

  if (!enabled) return null

  // Light adds on a dark page and subtracts on a light one.
  const blend = theme === 'light' ? 'multiply' : 'screen'

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] hidden md:block">
      <div
        ref={haloRef}
        className="cursor-halo absolute left-0 top-0 h-28 w-28 rounded-full will-change-transform"
        style={{ mixBlendMode: blend }}
      />
      <div
        ref={coreRef}
        className="cursor-core absolute left-0 top-0 h-6 w-6 rounded-full will-change-transform"
        style={{ mixBlendMode: blend }}
      />
    </div>
  )
}
