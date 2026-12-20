import { Suspense, lazy } from 'react'
import { SceneErrorBoundary } from '../components/ErrorBoundary'
import { useDeviceProfile } from '../lib/useDeviceTier'
import { useReducedMotion } from '../lib/useReducedMotion'
import { useInView } from '../lib/useInView'
import { useOnScreen, usePageVisible } from '../lib/useOnScreen'

const HeroScene = lazy(() => import('./HeroScene'))
const ClosingScene = lazy(() => import('./ClosingScene'))

/**
 * Static stand-in used when WebGL is unavailable or the visitor asked for
 * reduced motion. It is built from the same palette, so the page keeps its
 * composition instead of collapsing to a flat background.
 */
function StaticAurora({ variant = 'hero' }: { variant?: 'hero' | 'closing' }) {
  return (
    <div
      aria-hidden="true"
      className="grain absolute inset-0 overflow-hidden"
      style={{
        background:
          variant === 'hero'
            ? 'radial-gradient(60% 50% at 50% 42%, rgba(56,107,255,0.30) 0%, rgba(11,16,32,0.65) 48%, #08090D 78%)'
            : 'radial-gradient(70% 60% at 50% 100%, rgba(0,217,255,0.22) 0%, rgba(11,16,32,0.5) 45%, transparent 75%)',
      }}
    >
      <div
        className="absolute left-1/2 top-[42%] h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-[2px]"
        style={{
          background:
            'conic-gradient(from 210deg, rgba(0,217,255,0.42), rgba(56,107,255,0.18) 35%, rgba(246,196,88,0.26) 62%, rgba(0,217,255,0.42))',
          maskImage: 'radial-gradient(closest-side, transparent 48%, #000 56%, #000 72%, transparent 84%)',
          WebkitMaskImage:
            'radial-gradient(closest-side, transparent 48%, #000 56%, #000 72%, transparent 84%)',
        }}
      />
    </div>
  )
}

/** Full-bleed hero environment. Pauses once scrolled past or tab-hidden. */
export function HeroStage() {
  const profile = useDeviceProfile()
  const reducedMotion = useReducedMotion()
  const pageVisible = usePageVisible()
  const { ref, onScreen } = useOnScreen<HTMLDivElement>('10% 0px')

  const useWebGL = profile.webgl && !reducedMotion

  return (
    <div ref={ref} className="absolute inset-0">
      {useWebGL ? (
        <SceneErrorBoundary fallback={<StaticAurora />}>
          <Suspense fallback={<StaticAurora />}>
            <HeroScene profile={profile} paused={!onScreen || !pageVisible} />
          </Suspense>
        </SceneErrorBoundary>
      ) : (
        <StaticAurora />
      )}

      {/* Readability scrim: keeps the headline off the brightest pixels. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#08090D_8%,rgba(8,9,13,0.92)_38%,rgba(8,9,13,0.55)_62%,rgba(8,9,13,0.12)_86%,transparent_100%)] lg:bg-[linear-gradient(100deg,#08090D_4%,rgba(8,9,13,0.88)_22%,rgba(8,9,13,0.3)_48%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,#08090D,transparent)]"
      />
    </div>
  )
}

/** Section G's structure. Mounts only when the section reaches the viewport. */
export function ClosingStage() {
  const profile = useDeviceProfile()
  const reducedMotion = useReducedMotion()
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: '25% 0px' })

  const useWebGL = profile.webgl && !reducedMotion && inView

  return (
    <div ref={ref} className="absolute inset-0">
      {useWebGL ? (
        <SceneErrorBoundary fallback={<StaticAurora variant="closing" />}>
          <Suspense fallback={<StaticAurora variant="closing" />}>
            <ClosingScene profile={profile} />
          </Suspense>
        </SceneErrorBoundary>
      ) : (
        <StaticAurora variant="closing" />
      )}
    </div>
  )
}
