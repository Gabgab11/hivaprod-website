import { Logo } from '../components/Logo'
import { PlanDrawing } from '../components/PlanDrawing'
import { navLinks, site, socials } from '../data/site'
import { capabilities } from '../data/capabilities'
import { projects } from '../data/projects'
import { useScrollTo } from '../lib/smoothScroll'

type ColumnProps = { title: string; children: React.ReactNode }

function Column({ title, children }: ColumnProps) {
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <ul className="mt-6 space-y-3">{children}</ul>
    </div>
  )
}

function FooterLink({
  href,
  children,
  external,
}: {
  href: string
  children: React.ReactNode
  external?: boolean
}) {
  const { scrollTo } = useScrollTo()
  const inPage = href.startsWith('#')

  return (
    <li>
      <a
        href={href}
        data-cursor="hover"
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
        onClick={(event) => {
          if (inPage) {
            event.preventDefault()
            scrollTo(href)
          }
        }}
        className="text-sm text-muted transition-colors duration-400 hover:text-content"
      >
        {children}
      </a>
    </li>
  )
}

/** Section H. */
export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative isolate overflow-hidden border-t border-line bg-base">
      {/* The closing tower, drawn flat: the page ends on its own drawings. */}
      <div aria-hidden="true" className="plan-sheet -z-10">
        <PlanDrawing />
        <div className="plan-sweep" />
      </div>

      <div className="shell relative py-20">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-16">
          <div>
            <Logo className="text-content" />
            <p className="mt-6 max-w-[34ch] text-sm leading-[1.75] text-muted">
              {site.legalName} is an independent technology and digital innovation studio.
              We engineer digital products, platforms and intelligent systems — and we
              build products of our own.
            </p>
            <a
              href={`mailto:${site.email}`}
              data-cursor="hover"
              className="mt-7 inline-block border-b border-content/20 pb-1 text-sm text-content transition-colors duration-500 hover:border-signal hover:text-signal"
            >
              {site.email}
            </a>
          </div>

          <Column title="Navigate">
            {navLinks.map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {link.label}
              </FooterLink>
            ))}
            <FooterLink href="#contact">Contact</FooterLink>
          </Column>

          <Column title="Services">
            {capabilities.map((capability) => (
              <FooterLink key={capability.id} href="#capabilities">
                {capability.title}
              </FooterLink>
            ))}
          </Column>

          <div className="flex flex-col gap-12">
            <Column title="Selected work">
              {projects.map((project) => (
                <FooterLink key={project.id} href={project.href} external>
                  {project.name}
                </FooterLink>
              ))}
            </Column>
            <Column title="Elsewhere">
              {socials.map((social) => (
                <FooterLink key={social.href} href={social.href} external>
                  {social.label}
                </FooterLink>
              ))}
            </Column>
          </div>
        </div>

        <div className="rule mt-20" />

        <div className="mt-8 flex flex-col gap-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {site.legalName}. All rights reserved.
          </p>
          <p>{site.location} &middot; Working worldwide</p>
        </div>
      </div>
    </footer>
  )
}
