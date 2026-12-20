import { motion } from 'framer-motion'
import { ButtonLink } from '../components/Ui'
import { useReducedMotion } from '../lib/useReducedMotion'
import { EASE_OUT_EXPO as EASE } from '../lib/motion'


const HEADLINE = ['We engineer', "what's next."]

export function Hero({ ready }: { ready: boolean }) {
  const reducedMotion = useReducedMotion()
  const animate = ready ? 'visible' : 'hidden'

  // Reduced motion: everything is present from the start, nothing moves.
  const show = reducedMotion ? 'visible' : animate

  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative z-10 flex min-h-svh flex-col justify-end pb-[clamp(3rem,9vh,6rem)] pt-32"
    >
      <div className="shell flex flex-col gap-10">
        <motion.p
          variants={{
            hidden: { opacity: 0, y: 14 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.1, ease: EASE } },
          }}
          initial="hidden"
          animate={show}
          className="eyebrow max-w-[32ch]"
        >
          Independent technology &amp; digital innovation studio
        </motion.p>

        <h1 className="font-display text-[clamp(2.75rem,9.2vw,8.25rem)] leading-[0.9] tracking-[-0.045em]">
          {HEADLINE.map((line, lineIndex) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                variants={{
                  hidden: { y: '105%' },
                  visible: {
                    y: '0%',
                    transition: { duration: 1.15, delay: 0.25 + lineIndex * 0.1, ease: EASE },
                  },
                }}
                initial="hidden"
                animate={show}
                className={`block will-change-transform ${
                  lineIndex === 1 ? 'text-gradient' : 'text-content'
                }`}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 1, delay: 0.55, ease: EASE } },
          }}
          initial="hidden"
          animate={show}
          className="flex flex-col gap-9 lg:flex-row lg:items-end lg:justify-between lg:gap-16"
        >
          <p className="max-w-[54ch] text-[clamp(1rem,1.6vw,1.1875rem)] leading-[1.7] text-muted">
            We turn ambitious ideas into intelligent digital products, powerful platforms,
            and technology that moves businesses forward.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href="#work">Explore our work</ButtonLink>
            <ButtonLink href="#contact" variant="ghost">
              Let&rsquo;s build something
            </ButtonLink>
          </div>
        </motion.div>
      </div>

      <motion.div
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 1, delay: 1.1 } },
        }}
        initial="hidden"
        animate={show}
        aria-hidden="true"
        className="shell mt-12 flex items-center gap-4"
      >
        <span className="relative h-10 w-px overflow-hidden bg-content/12">
          {!reducedMotion && (
            <motion.span
              className="absolute inset-x-0 top-0 h-4 bg-signal"
              animate={{ y: ['-100%', '280%'] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </span>
        <span className="eyebrow">Scroll</span>
      </motion.div>
    </section>
  )
}
