import { useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SmoothScrollProvider } from './lib/smoothScroll'
import { ThemeProvider } from './lib/theme'
import { Preloader } from './components/Preloader'
import { Cursor } from './components/Cursor'
import { Nav } from './components/Nav'
import { Hero } from './sections/Hero'
import { Intro } from './sections/Intro'
import { Capabilities } from './sections/Capabilities'
import { Work } from './sections/Work'
import { Approach } from './sections/Approach'
import { WhyUs } from './sections/WhyUs'
import { Contact } from './sections/Contact'
import { Footer } from './sections/Footer'
import { HeroStage } from './three/Stage'
import { startPointerTracking } from './lib/pointer'

export default function App() {
  const [ready, setReady] = useState(false)
  const onPreloaderDone = useCallback(() => setReady(true), [])

  // One listener feeds every scene, whether or not the hero canvas mounted.
  useEffect(() => startPointerTracking(), [])

  // Pinned sections measure themselves at mount, before fonts have settled.
  useEffect(() => {
    if (!ready) return
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 120)
    return () => window.clearTimeout(timer)
  }, [ready])

  return (
    <ThemeProvider>
      <SmoothScrollProvider>
        <Preloader onDone={onPreloaderDone} />
        <Cursor />
        <Nav />

        <main id="main">
          {/*
            The hero canvas stays pinned behind both the hero and the intro
            while the lattice morphs, then scrolls away with them. The negative
            margin keeps the sticky layer out of the document flow.
          */}
          <div className="relative">
            <div className="pointer-events-none sticky top-0 -mb-[100svh] h-svh w-full">
              <HeroStage />
            </div>
            <Hero ready={ready} />
            <Intro />
          </div>

          <Capabilities />
          <Work />
          <Approach />
          <WhyUs />
          <Contact />
        </main>

        <Footer />
      </SmoothScrollProvider>
    </ThemeProvider>
  )
}
