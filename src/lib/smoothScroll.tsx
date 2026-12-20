import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { scroll } from './pointer'
import { useReducedMotion } from './useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

type ScrollApi = { scrollTo: (target: string | number) => void }

const ScrollContext = createContext<ScrollApi>({
  scrollTo: (target) => {
    if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' })
    }
  },
})

export const useScrollTo = () => useContext(ScrollContext)

/**
 * Lenis drives the page, GSAP's ticker drives Lenis, and ScrollTrigger reads
 * from Lenis. Keeping all three on one clock is what stops scroll-linked
 * animation from jittering against the real scroll position.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)
  const [api, setApi] = useState<ScrollApi | null>(null)

  /*
   * Reduced motion means no Lenis, but the scroll store still feeds the nav
   * state and the reading-progress bar, so keep it fed from native scroll.
   */
  useEffect(() => {
    if (!reducedMotion) return

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      scroll.y = window.scrollY
      scroll.progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0
      scroll.velocity = 0
      document.documentElement.style.setProperty(
        '--scroll-progress',
        scroll.progress.toFixed(4),
      )
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion) return

    /*
     * `lerp` rather than `duration`: a fixed-duration ease restarts on every
     * wheel tick, which is what makes scrolling feel like it is catching up
     * with you. A constant catch-up rate stays continuous under repeated
     * input, which is the difference between smooth and laggy.
     */
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 1,
      smoothWheel: true,
      // Native momentum on touch beats anything we can simulate.
      syncTouch: false,
      touchMultiplier: 1.5,
    })
    lenisRef.current = lenis

    const onScroll = (event: Lenis) => {
      scroll.y = event.scroll
      scroll.progress = event.progress
      scroll.velocity = event.velocity
      document.documentElement.style.setProperty(
        '--scroll-progress',
        event.progress.toFixed(4),
      )
      ScrollTrigger.update()
    }
    lenis.on('scroll', onScroll)

    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // A pinned section re-measuring on every mobile URL-bar nudge causes a
    // visible jump mid-scroll.
    ScrollTrigger.config({ ignoreMobileResize: true })

    setApi({
      scrollTo: (target) => lenis.scrollTo(target, { offset: -8, duration: 1.4 }),
    })

    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  // Reduced motion: no Lenis, so fall through to the native-scroll default.
  if (reducedMotion || !api) return <>{children}</>

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>
}
