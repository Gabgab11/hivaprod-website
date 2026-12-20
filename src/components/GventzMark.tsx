/**
 * The G-ventZ wordmark, as the product sets it: Bricolage Grotesque 800
 * with the trailing Z in their brand coral.
 */
export function GventzMark({
  className = '',
  size = 'lg',
}: {
  className?: string
  size?: 'sm' | 'lg'
}) {
  return (
    <span
      className={`gv-display inline-block leading-none ${
        size === 'lg' ? 'text-[clamp(2rem,4.4vw,3.25rem)]' : 'text-[1.0625rem]'
      } ${className}`}
      style={{ color: 'var(--gv-text)' }}
    >
      G-vent<span style={{ color: 'var(--gv-z)' }}>Z</span>
    </span>
  )
}
