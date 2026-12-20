import { ButtonLink } from '../components/Ui'
import { FadeUp, Reveal } from '../components/Reveal'
import { ClosingStage } from '../three/Stage'
import { site } from '../data/site'

/** Section G. The closing WebGL structure mounts behind this when in view. */
export function Contact() {
  return (
    <section
      id="contact"
      aria-label="Start a conversation"
      className="grain relative isolate flex min-h-svh items-center overflow-hidden border-t border-line bg-base py-[clamp(6rem,16vh,11rem)]"
    >
      <div
        className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent_0%,#000_14%,#000_84%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,#000_14%,#000_84%,transparent_100%)]"
      >
        <ClosingStage />
      </div>
      {/* Keeps the closing copy readable over the structure. */}
      <div
        aria-hidden="true"
        className="scrim-closing absolute inset-0 -z-10"
      />

      <div className="shell relative">
        <div className="flex items-center gap-4">
          <span className="h-1.5 w-1.5 rounded-full bg-signal glow-signal" />
          <span className="eyebrow">Start a conversation</span>
        </div>

        <Reveal
          as="h2"
          className="mt-10 max-w-[13ch] font-display text-[clamp(2.75rem,9vw,7.5rem)] leading-[0.9] text-content"
          stagger={0.04}
        >
          Have an ambitious idea? Let&rsquo;s make it real.
        </Reveal>

        <FadeUp delay={0.1} className="mt-10">
          <p className="max-w-[48ch] text-[clamp(1rem,1.6vw,1.1875rem)] leading-[1.7] text-muted">
            We partner with businesses and ambitious founders to turn complex challenges
            into meaningful digital products.
          </p>
        </FadeUp>

        <FadeUp delay={0.18} className="mt-12">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
            <ButtonLink href={`mailto:${site.email}`}>Start a conversation</ButtonLink>
            <a
              href={`mailto:${site.email}`}
              data-cursor="hover"
              className="border-b border-content/20 pb-1 font-display text-[1.0625rem] text-content/80 transition-colors duration-500 hover:border-signal hover:text-signal"
            >
              {site.email}
            </a>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
