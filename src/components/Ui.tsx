import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { Magnetic } from './Magnetic'
import { Reveal } from './Reveal'
import { useScrollTo } from '../lib/smoothScroll'

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: 'solid' | 'ghost'
  children: ReactNode
}

/** Primary / secondary action. In-page hrefs route through Lenis. */
export function ButtonLink({
  variant = 'solid',
  children,
  className = '',
  href,
  ...rest
}: ButtonLinkProps) {
  const { scrollTo } = useScrollTo()
  const isInPage = href?.startsWith('#')

  const base =
    'group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full px-6 py-3.5 text-[0.9375rem] font-500 transition-colors duration-500'
  const styles =
    variant === 'solid'
      ? 'bg-content text-base hover:text-base'
      : 'border border-content/18 text-content hover:border-signal/60'

  return (
    <Magnetic strength={10}>
      <a
        href={href}
        className={`${base} ${styles} ${className}`}
        data-cursor="hover"
        onClick={(event) => {
          if (isInPage && href) {
            event.preventDefault()
            scrollTo(href)
          }
          rest.onClick?.(event)
        }}
        {...rest}
      >
        {variant === 'solid' && (
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 translate-y-full bg-linear-to-r from-signal to-accent transition-transform duration-600 ease-[var(--ease-out-expo)] group-hover:translate-y-0"
          />
        )}
        <span className="relative">{children}</span>
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          className="relative transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1"
        >
          <path d="M1 7h11M7.5 2.5 12 7l-4.5 4.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </a>
    </Magnetic>
  )
}

type SectionHeaderProps = {
  eyebrow: string
  title: string
  lead?: string
  className?: string
  align?: 'start' | 'between'
}

/** The consistent opening move for every section. */
export function SectionHeader({
  eyebrow,
  title,
  lead,
  className = '',
  align = 'between',
}: SectionHeaderProps) {
  return (
    <header className={className}>
      <div className="flex items-center gap-4">
        <span className="h-1.5 w-1.5 rounded-full bg-signal glow-signal" />
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <div className="rule mt-5 mb-10" />
      <div
        className={
          align === 'between'
            ? 'flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-20'
            : 'flex flex-col gap-8'
        }
      >
        <Reveal
          as="h2"
          className="max-w-[18ch] font-display text-[clamp(2.25rem,6vw,4.75rem)] text-content"
        >
          {title}
        </Reveal>
        {lead && (
          <Reveal
            as="p"
            className="max-w-[46ch] text-[1.0625rem] leading-[1.65] text-muted lg:pb-2"
            stagger={0.012}
          >
            {lead}
          </Reveal>
        )}
      </div>
    </header>
  )
}
