import { Suspense, lazy } from 'react'
import { SceneErrorBoundary } from '../components/ErrorBoundary'
import { useDeviceProfile } from '../lib/useDeviceTier'
import { useTheme } from '../lib/theme'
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
      className={`grain absolute inset-0 overflow-hidden ${
        variant === 'hero' ? 'aurora-hero' : 'aurora-closing'
      }`}
    >
      <div className="aurora-ring absolute left-1/2 top-[42%] h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-[2px]" />
    </div>
  )
}

/** Full-bleed hero environment. Pauses once scrolled past or tab-hidden. */
export function HeroStage() {
  const profile = useDeviceProfile()
  const { theme } = useTheme()
  const reducedMotion = useReducedMotion()
  const pageVisible = usePageVisible()
  const { ref, onScreen } = useOnScreen<HTMLDivElement>('10% 0px')

  const useWebGL = profile.webgl && !reducedMotion

  return (
    <div ref={ref} className="absolute inset-0">
      {useWebGL ? (
        <SceneErrorBoundary fallback={<StaticAurora />}>
          <Suspense fallback={<StaticAurora />}>
            <HeroScene
              profile={profile}
              paused={!onScreen || !pageVisible}
              theme={theme}
            />
          </Suspense>
        </SceneErrorBoundary>
      ) : (
        <StaticAurora />
      )}

      {/* Readability scrim: keeps the headline off the brightest pixels. */}
      <div
        aria-hidden="true"
        className="scrim-hero pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="scrim-bottom pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
      />
    </div>
  )
}

/** Section G's structure. Mounts only when the section reaches the viewport. */
export function ClosingStage() {
  const profile = useDeviceProfile()
  const { theme } = useTheme()
  const reducedMotion = useReducedMotion()
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: '25% 0px' })

  const useWebGL = profile.webgl && !reducedMotion && inView

  return (
    <div ref={ref} className="absolute inset-0">
      {useWebGL ? (
        <SceneErrorBoundary fallback={<StaticAurora variant="closing" />}>
          <Suspense fallback={<StaticAurora variant="closing" />}>
            <ClosingScene profile={profile} theme={theme} />
          </Suspense>
        </SceneErrorBoundary>
      ) : (
        <StaticAurora variant="closing" />
      )}
    </div>
  )
}
