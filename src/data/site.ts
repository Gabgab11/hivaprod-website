/**
 * Single source of truth for everything that is a real company detail or a
 * placeholder waiting on one. Replace the PLACEHOLDER values and the whole
 * site updates.
 */
export const site = {
  name: 'Hivaprod',
  legalName: 'Hivaprod Technologies',
  tagline: 'Independent technology & digital innovation studio',
  // PLACEHOLDER — swap for the real inbox.
  email: 'hello@hivaprod.com',
  // PLACEHOLDER — swap for the production domain.
  url: 'https://hivaprod.com',
  location: 'Lagos, Nigeria',
  founded: 2024,
} as const

export const navLinks = [
  { label: 'Studio', href: '#studio' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Work', href: '#work' },
  { label: 'Approach', href: '#approach' },
] as const

export const socials = [
  { label: 'Instagram', href: 'https://www.instagram.com/hivaprodtechnologies/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/hivaprod/' },
  { label: 'Facebook', href: 'https://www.facebook.com/hivaprod/' },
] as const
