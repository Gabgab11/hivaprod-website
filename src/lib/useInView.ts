import { useEffect, useRef, useState } from 'react'

/**
 * Fires once when an element first enters the viewport. Used to gate both
 * entrance animations and the lazy mounting of the heavier 3D scenes.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: { rootMargin?: string; threshold?: number } = {},
) {
  const { rootMargin = '0px 0px -12% 0px', threshold = 0 } = options
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin, threshold },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin, threshold])

  return { ref, inView }
}
