export type MockRow = {
  title: string
  meta: string
  /** Highlights the row in the brand accent. */
  accent?: boolean
}

export type ProjectScreen = {
  id: string
  /** Tab label in the case study. */
  label: string
  /** Chrome style for the mockup frame. */
  frame: 'browser' | 'mobile'
  /** Fake address bar / status bar text. */
  chrome: string
  heading: string
  sub: string
  chips: readonly string[]
  rows: readonly MockRow[]
}

/** One of G-ventZ's drawn event cards. */
export type EventTicketSpec = {
  shape: 'ticket' | 'badge' | 'pill' | 'folder'
  /** \n splits into two lines, as the product does. */
  title: string
  meta: string
  tone: 'coral' | 'sun' | 'mint' | 'sky' | 'rose' | 'lilac' | 'paper'
}

export type Project = {
  id: string
  name: string
  /**
   * Render the case study in the product's own design system. `gventz`
   * scopes it to the .gv token set — Bricolage Grotesque / Manrope, their
   * surfaces, radii and gold accent.
   */
  brand: 'hivaprod' | 'gventz'
  category: string
  status: string
  statement: string
  description: string
  href: string
  /** What Hivaprod actually engineered. No metrics, no claims. */
  built: readonly string[]
  screens: readonly ProjectScreen[]
  /** Optional decorative cards drawn in the product's own card language. */
  tickets?: readonly EventTicketSpec[]
}

/**
 * The portfolio is a plain array — adding the next project means appending
 * one object here. Nothing in the Work section is hard-coded to G-ventZ.
 */
export const projects: readonly Project[] = [
  {
    id: 'gventz',
    name: 'G-ventZ',
    brand: 'gventz',
    category: 'Product Engineering / Event Technology',
    status: 'Live',
    statement: 'Every celebration, one place.',
    description:
      'A modern event platform simplifying how people create, discover, manage, and experience celebrations.',
    href: 'https://gventz.com/',
    built: [
      'Event creation with ticket types, custom questions and host branding',
      'Paystack-backed payments that split a host\u2019s share straight to their bank',
      'QR check-in, guest lists, approvals and announcements',
      'Team roles with a full activity log over every change',
      'A seven-language interface and multi-currency pricing',
    ],
    screens: [
      {
        id: 'discover',
        label: 'Discover',
        frame: 'browser',
        chrome: 'gventz.com/discover',
        heading: 'Happening soon',
        sub: 'Find events near you, or open a host\u2019s link.',
        chips: ['All', 'Free', 'This weekend', 'Nearby'],
        rows: [
          { title: 'Owambe \u2014 Saturday', meta: 'Lagos \u00b7 Free' },
          { title: 'Sangeet Night', meta: 'Mumbai \u00b7 Tickets' },
          { title: 'Naming Ceremony', meta: 'Ibadan \u00b7 Invite only' },
          { title: 'Braai & Sundowners', meta: 'Cape Town \u00b7 Tickets', accent: true },
        ],
      },
      {
        id: 'event',
        label: 'Event page',
        frame: 'browser',
        chrome: 'gventz.com/e/your-event',
        heading: 'Your event, your look',
        sub: 'One link. Guests register or pay in a few steps.',
        chips: ['Ticket types', 'Questions', 'Discounts', 'Group tickets'],
        rows: [
          { title: 'Early bird', meta: 'Limited' },
          { title: 'Standard entry', meta: 'On sale' },
          { title: 'Table of ten', meta: 'Group', accent: true },
        ],
      },
      {
        id: 'guests',
        label: 'Guest list',
        frame: 'browser',
        chrome: 'gventz.com/host/guests',
        heading: 'Know who is coming',
        sub: 'Approve requests, send announcements, check guests in.',
        chips: ['Approved', 'Pending', 'Checked in', 'Activity log'],
        rows: [
          { title: 'Scan at the door', meta: 'QR check-in', accent: true },
          { title: 'Invite your team', meta: 'Roles & permissions' },
          { title: 'Every change recorded', meta: 'Activity log' },
        ],
      },
      {
        id: 'tickets',
        label: 'My tickets',
        frame: 'mobile',
        chrome: 'G-ventZ',
        heading: 'My tickets',
        sub: 'Every ticket in one place, with its QR code.',
        chips: ['Upcoming', 'Past'],
        rows: [
          { title: 'Iftar Night', meta: 'Cairo \u00b7 QR ready', accent: true },
          { title: 'Outdooring', meta: 'Accra' },
          { title: 'Quincea\u00f1era', meta: 'Mexico City' },
        ],
      },
    ],
    // The tones and card shapes are G-ventZ's own.
    tickets: [
      { shape: 'ticket', title: 'Traditional\nEngagement', meta: 'Enugu · Sat', tone: 'lilac' },
      { shape: 'pill', title: 'Outdooring', meta: 'Accra', tone: 'mint' },
      { shape: 'badge', title: 'Owambe', meta: 'Lagos', tone: 'sun' },
    ],
  },
]
