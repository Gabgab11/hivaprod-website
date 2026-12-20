type LogoProps = { className?: string; withWordmark?: boolean }

/** The Hivaprod mark: two uprights and an amber core on a 3x3 grid. */
export function Logo({ className = '', withWordmark = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width="22"
        height="22"
        viewBox="0 0 328 328"
        aria-hidden="true"
        className="shrink-0"
      >
        <g fill="currentColor">
          <rect width="100" height="100" rx="18" />
          <rect y="114" width="100" height="100" rx="18" />
          <rect y="228" width="100" height="100" rx="18" />
          <rect x="228" width="100" height="100" rx="18" />
          <rect x="228" y="114" width="100" height="100" rx="18" />
          <rect x="228" y="228" width="100" height="100" rx="18" />
        </g>
        <rect x="114" y="114" width="100" height="100" rx="18" fill="var(--color-amber)" />
      </svg>
      {withWordmark && (
        <span className="font-display text-[0.95rem] font-600 tracking-[-0.02em]">
          Hivaprod
        </span>
      )}
    </span>
  )
}
