import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Logo } from './Logo'
import { Magnetic } from './Magnetic'
import { ThemeToggle } from './ThemeToggle'
import { navLinks, site } from '../data/site'
import { useScrollTo } from '../lib/smoothScroll'
import { scroll } from '../lib/pointer'
import { DUR, EASE_OUT_EXPO as EASE } from '../lib/motion'

export function Nav() {
  const { scrollTo } = useScrollTo()
  const [condensed, setCondensed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  /*
   * Polled on rAF rather than a scroll listener, because Lenis owns scroll.
   * The state only changes when the threshold is actually crossed — setting
   * it every frame would re-render the nav 60x a second for nothing.
   */
  const condensedRef = useRef(false)
  useEffect(() => {
    let frame = 0
    const tick = () => {
      // Hysteresis, so a nudge around the threshold can't flicker the bar.
      const limit = window.innerHeight * (condensedRef.current ? 0.3 : 0.38)
      const next = scroll.y > limit
      if (next !== condensedRef.current) {
        condensedRef.current = next
        setCondensed(next)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const go = (href: string) => {
    setMenuOpen(false)
    // Let the overlay finish collapsing before the page starts moving.
    window.setTimeout(() => scrollTo(href), menuOpen ? 220 : 0)
  }

  return (
    <>
      <a
        href="#studio"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-content focus:px-5 focus:py-2.5 focus:text-base"
      >
        Skip to content
      </a>

      <motion.header
        initial={{ y: -28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: DUR.d5, delay: 0.25, ease: EASE }}
        className="fixed inset-x-0 top-0 z-[80]"
      >
        <div
          className={`mx-auto flex max-w-[88rem] items-center justify-between gap-6 px-[clamp(1.25rem,4vw,4.5rem)] transition-all duration-700 ease-[var(--ease-out-expo)] ${
            condensed ? 'py-3' : 'py-6'
          }`}
        >
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault()
              go('#top')
            }}
            aria-label={`${site.legalName} — home`}
            data-cursor="hover"
            className={`relative z-10 rounded-full text-content transition-all duration-700 ease-[var(--ease-out-expo)] ${
              condensed
                ? 'border border-content/10 bg-base/70 px-4 py-2 backdrop-blur-xl'
                : 'border border-transparent px-0 py-2'
            }`}
          >
            <Logo />
          </a>

          <nav
            aria-label="Primary"
            className={`hidden items-center gap-1 rounded-full border px-2 py-1.5 transition-all duration-700 ease-[var(--ease-out-expo)] md:flex ${
              condensed
                ? 'border-content/10 bg-base/70 backdrop-blur-xl'
                : 'border-transparent bg-transparent'
            }`}
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => {
                  event.preventDefault()
                  go(link.href)
                }}
                data-cursor="hover"
                className="group relative px-4 py-2 text-[0.875rem] font-500 text-muted transition-colors duration-400 hover:text-content"
              >
                {link.label}
                <span className="absolute inset-x-4 bottom-1.5 h-px origin-left scale-x-0 bg-signal transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden sm:inline-flex" />

            <Magnetic strength={8}>
              <a
                href="#contact"
                onClick={(event) => {
                  event.preventDefault()
                  go('#contact')
                }}
                data-cursor="hover"
                className="hidden rounded-full border border-content/18 px-5 py-2.5 text-[0.875rem] font-500 text-content transition-colors duration-500 hover:border-signal/60 hover:text-signal sm:inline-flex"
              >
                Let&rsquo;s talk
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              data-cursor="hover"
              className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-content/12 bg-base/70 backdrop-blur-xl md:hidden"
            >
              <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
              <span className="relative block h-3 w-4">
                <span
                  className={`absolute left-0 h-px w-full bg-content transition-all duration-400 ease-[var(--ease-out-expo)] ${
                    menuOpen ? 'top-1.5 rotate-45' : 'top-0'
                  }`}
                />
                <span
                  className={`absolute left-0 h-px w-full bg-content transition-all duration-400 ease-[var(--ease-out-expo)] ${
                    menuOpen ? 'top-1.5 -rotate-45' : 'top-3'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Reading-progress hairline. */}
        <div
          aria-hidden="true"
          className="h-px origin-left bg-linear-to-r from-accent via-signal to-brand"
          style={{ transform: 'scaleX(var(--scroll-progress, 0))' }}
        />
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: EASE }}
            className="fixed inset-0 z-[75] flex flex-col justify-end bg-base/95 px-6 pb-14 pt-28 backdrop-blur-2xl md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {[...navLinks, { label: "Let's talk", href: '#contact' }].map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => {
                    event.preventDefault()
                    go(link.href)
                  }}
                  initial={{ y: 28, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.1 + index * 0.06, ease: EASE }}
                  className="border-b border-content/8 py-4 font-display text-[2rem] text-content"
                >
                  {link.label}
                </motion.a>
              ))}
            </nav>
            <div className="mt-10 flex items-center justify-between gap-4">
              <p className="text-sm text-muted">{site.email}</p>
              <ThemeToggle />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
