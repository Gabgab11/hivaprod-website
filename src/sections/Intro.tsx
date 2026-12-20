import { FadeUp, Reveal } from '../components/Reveal'

/**
 * Section B. Sits over the tail of the hero canvas while the lattice
 * collapses into the Hivaprod mark behind it.
 */
export function Intro() {
  return (
    <section
      id="studio"
      aria-label="About the studio"
      className="relative z-10 flex min-h-svh items-center py-[clamp(6rem,14vh,10rem)]"
    >
      <div className="shell">
        <div className="max-w-[62rem]">
          <div className="flex items-center gap-4">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            <span className="eyebrow">The studio</span>
          </div>

          <Reveal
            as="h2"
            className="mt-9 font-display text-[clamp(2rem,5.4vw,4.5rem)] leading-[0.98] text-content"
            stagger={0.035}
          >
            Beyond writing code. We engineer possibilities.
          </Reveal>

          <FadeUp delay={0.12} className="mt-10 max-w-[52ch]">
            <p className="text-[clamp(1rem,1.5vw,1.1875rem)] leading-[1.75] text-muted">
              We are a technology company focused on solving complex problems through
              thoughtful engineering, intelligent systems, and beautifully crafted digital
              experiences.
            </p>
          </FadeUp>

          <FadeUp delay={0.22} className="mt-14">
            <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-content/5 sm:grid-cols-3">
              {[
                { term: 'Based in', detail: 'Lagos, Nigeria' },
                { term: 'Working', detail: 'Remotely, worldwide' },
                { term: 'Shipping', detail: 'Products of our own' },
              ].map((item) => (
                <div key={item.term} className="bg-base/85 px-6 py-7 backdrop-blur-sm">
                  <dt className="eyebrow">{item.term}</dt>
                  <dd className="mt-3 font-display text-[1.0625rem] text-content">
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
