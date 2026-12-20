import { useEffect, useRef, useState } from 'react'

/** Continuous visibility — unlike useInView it reports leaving too. */
export function useOnScreen<T extends HTMLElement = HTMLDivElement>(rootMargin = '20% 0px') {
  const ref = useRef<T | null>(null)
  const [onScreen, setOnScreen] = useState(true)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      rootMargin,
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin])

  return { ref, onScreen }
}

/** False while the tab is hidden, so background tabs stop rendering. */
export function usePageVisible(): boolean {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const onChange = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])
  return visible
}
