import { useEffect, useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../lib/useReducedMotion'

type MagneticProps = {
  children: ReactNode
  /** How far the element is allowed to chase the cursor, in px. */
  strength?: number
  className?: string
}

/**
 * Pulls its child toward the cursor while hovered. Pointer-fine only —
 * on touch there is no cursor to chase and the transform just gets in the way.
 */
export function Magnetic({ children, strength = 14, className = '' }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node || reducedMotion) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const xTo = gsap.quickTo(node, 'x', { duration: 0.5, ease: 'power3.out' })
    const yTo = gsap.quickTo(node, 'y', { duration: 0.5, ease: 'power3.out' })

    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height / 2)
      xTo((dx / rect.width) * strength * 2)
      yTo((dy / rect.height) * strength * 2)
    }
    const onLeave = () => {
      xTo(0)
      yTo(0)
    }

    node.addEventListener('pointermove', onMove)
    node.addEventListener('pointerleave', onLeave)
    return () => {
      node.removeEventListener('pointermove', onMove)
      node.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf(node)
    }
  }, [reducedMotion, strength])

  return (
    <span ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  )
}
