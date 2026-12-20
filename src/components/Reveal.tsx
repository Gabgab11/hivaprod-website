import { motion, type Variants } from 'framer-motion'
import type { ElementType, ReactNode } from 'react'
import { useReducedMotion } from '../lib/useReducedMotion'
import { EASE_OUT_EXPO as EASE } from '../lib/motion'

const container: Variants = {
  hidden: {},
  visible: (stagger: number) => ({
    transition: { staggerChildren: stagger, delayChildren: 0.05 },
  }),
}

const word: Variants = {
  hidden: { y: '110%', opacity: 0 },
  visible: { y: '0%', opacity: 1, transition: { duration: 1.05, ease: EASE } },
}

type RevealProps = {
  children: string
  as?: ElementType
  className?: string
  stagger?: number
  delay?: number
}

/**
 * Masked per-word entrance. Words rise out of a clipped line box, which is
 * what makes the reveal read as typeset rather than faded in.
 */
export function Reveal({
  children,
  as: Tag = 'span',
  className = '',
  stagger = 0.045,
  delay = 0,
}: RevealProps) {
  const reducedMotion = useReducedMotion()
  const words = children.split(' ')

  if (reducedMotion) return <Tag className={className}>{children}</Tag>

  return (
    <Tag className={className}>
      <motion.span
        className="inline"
        variants={container}
        custom={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={{ delayChildren: delay }}
      >
        {words.map((text, index) => (
          <span
            key={`${text}-${index}`}
            className="inline-flex overflow-hidden pb-[0.12em] align-bottom"
          >
            <motion.span variants={word} className="inline-block will-change-transform">
              {text}
              {index < words.length - 1 ? '\u00a0' : ''}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  )
}

type FadeUpProps = {
  children: ReactNode
  className?: string
  delay?: number
  distance?: number
}

/** The workhorse entrance for anything that isn't type. */
export function FadeUp({ children, className = '', delay = 0, distance = 26 }: FadeUpProps) {
  const reducedMotion = useReducedMotion()
  if (reducedMotion) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}
