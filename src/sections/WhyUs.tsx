import { motion } from 'framer-motion'
import { FadeUp, Reveal } from '../components/Reveal'
import { principles } from '../data/approach'
import { EASE_OUT_EXPO as EASE } from '../lib/motion'


/**
 * Section F. Editorial rather than card-based: a single enormous statement,
 * then the philosophy as a numbered manuscript down the right-hand column.
 */
export function WhyUs() {
  return (
    <section
      id="why"
      aria-label="Why us"
      className="relative border-t border-line bg-base py-[clamp(6rem,14vh,10rem)]"
    >
      <div className="shell">
        <div className="flex items-center gap-4">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          <span className="eyebrow">Why us</span>
        </div>

        <Reveal
          as="h2"
          className="mt-10 max-w-[14ch] font-display text-[clamp(2.5rem,8vw,6.5rem)] leading-[0.92] text-content"
          stagger={0.04}
        >
          Great technology starts with asking better questions.
        </Reveal>

        <div className="mt-20 grid gap-16 lg:mt-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <FadeUp>
            <div className="lg:sticky lg:top-32">
              <p className="max-w-[34ch] text-[1.0625rem] leading-[1.75] text-muted">
                Most technology projects fail long before anyone writes code — at the
                moment the wrong question gets answered very well.
              </p>
              <p className="mt-6 max-w-[34ch] text-[1.0625rem] leading-[1.75] text-muted">
                So we start earlier than the brief, stay longer than the launch, and treat
                the thing we build as ours to stand behind.
              </p>
              <div className="rule mt-12" />
            </div>
          </FadeUp>

          <ol className="border-t border-line">
            {principles.map((principle, index) => (
              <motion.li
                key={principle.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -12% 0px' }}
                transition={{ duration: 0.85, delay: index * 0.05, ease: EASE }}
                className="group grid gap-4 border-b border-line py-9 sm:grid-cols-[3rem_1fr] sm:gap-8"
              >
                <span className="font-display text-xs tabular-nums text-muted transition-colors duration-500 group-hover:text-signal">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-display text-[clamp(1.25rem,2.4vw,1.875rem)] leading-tight text-content">
                    {principle.title}
                  </h3>
                  <p className="mt-4 max-w-[52ch] text-[0.9375rem] leading-[1.75] text-muted">
                    {principle.body}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
