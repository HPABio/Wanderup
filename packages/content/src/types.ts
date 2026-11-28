/**
 * Domain types shared by the website (apps/web), the CMS (apps/cms) and the seed data.
 *
 * The website never talks to Payload's raw document shapes directly: the data layer
 * in apps/web normalizes Payload documents (or the bundled seed data) into these types.
 */

/** An image as the frontend needs it. `src` is an absolute URL or a site-relative path. */
export interface Img {
  src: string
  /** responsive candidates, e.g. "/media/a-800.webp 800w, /media/a-1600.webp 1600w" */
  srcSet?: string
  alt: string
  width?: number
  height?: number
  /** focal point in percent (0–100), used for object-position */
  focalX?: number
  focalY?: number
  caption?: string
}

export interface Link {
  label: string
  href: string
}

export interface Phone {
  /** human readable, e.g. "04606 95200" */
  display: string
  /** E.164 for tel: links, e.g. "+49460695200" */
  e164: string
}

// ---------------------------------------------------------------------------
// Practice / settings
// ---------------------------------------------------------------------------
export type BookingMode = 'link' | 'embed'

export interface BookingSettings {
  provider: 'drflex'
  /** public Dr. Flex practice profile with live slots (always works) */
  profileUrl: string
  /** generic Dr. Flex embed script for non-WordPress sites (optional) */
  embedScriptUrl?: string
  mode: BookingMode
  /** consent text shown before any third-party script is loaded */
  consentNote: string
}

export interface Practice {
  name: string
  shortName: string
  legalName: string
  specialization?: string
  tagline: string
  foundedYear: number
  employees: number
  address: {
    street: string
    postalCode: string
    city: string
    region: string
    country: string
  }
  geo: { lat: number; lng: number }
  phone: Phone
  fax?: Phone
  email: string
  social: { network: 'facebook' | 'instagram'; url: string }[]
  /** languages spoken by the team besides German */
  languages: string[]
  certification?: string
  parking?: string
  accessibility?: string
  booking: BookingSettings
}

// ---------------------------------------------------------------------------
// Opening hours
// ---------------------------------------------------------------------------
/** 0 = Sunday … 6 = Saturday (same as Date#getDay) */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface DayHours {
  day: Weekday
  open: boolean
  /** "HH:MM" local time (Europe/Berlin) */
  from?: string
  to?: string
  /** optional second block, e.g. after a lunch break */
  from2?: string
  to2?: string
  note?: string
}

export interface HoursException {
  /** inclusive, "YYYY-MM-DD" */
  from: string
  /** inclusive, "YYYY-MM-DD" */
  to: string
  label: string
  closed: boolean
  /** special hours on these days if not closed */
  opens?: string
  closes?: string
}

export interface OpeningHours {
  weekly: DayHours[]
  exceptions: HoursException[]
  /** default true: public holidays in Schleswig-Holstein count as closed days */
  closedOnPublicHolidays?: boolean
  note?: string
}

export interface EmergencyService {
  title: string
  description: string
  phone: Phone
  url: string
  /** short routing hint shown when the practice is closed */
  hint: string
  /** guidance on when to call 112 instead */
  lifeThreatening: string
}

// ---------------------------------------------------------------------------
// Services (Leistungen)
// ---------------------------------------------------------------------------
export type ServiceCategory = 'vorsorge' | 'erhalt' | 'ersatz' | 'diagnostik'

export const serviceCategories: Record<ServiceCategory, { label: string; description: string; order: number }> = {
  vorsorge: {
    label: 'Vorsorge & Kinder',
    description: 'Damit Zähne gesund bleiben – von der Kinderprophylaxe bis zur professionellen Zahnreinigung.',
    order: 1,
  },
  erhalt: {
    label: 'Zähne erhalten',
    description: 'Füllungen, Wurzelbehandlungen und Parodontitis-Therapie, um eigene Zähne möglichst lange zu bewahren.',
    order: 2,
  },
  ersatz: {
    label: 'Zahnersatz & Ästhetik',
    description: 'Kronen, Brücken, Implantate und Prothesen – zum großen Teil gefertigt in unserem eigenen Labor.',
    order: 3,
  },
  diagnostik: {
    label: 'Diagnostik & Funktion',
    description: 'Digitales Röntgen, Mikroskop und die Behandlung von Kiefergelenksbeschwerden.',
    order: 4,
  },
}

export interface Fact {
  label: string
  value: string
}

export interface Faq {
  q: string
  /** HTML (from CMS rich text or rendered markdown) */
  a: string
}

export type BookingReasonSlug = 'schmerzen' | 'kontrolle' | 'pzr' | 'kinder' | 'neu' | 'zweitmeinung'

export interface Service {
  slug: string
  title: string
  menuTitle: string
  category: ServiceCategory
  order: number
  summary: string
  intro: string
  /** rendered HTML body */
  bodyHtml: string
  image?: Img
  bookingReason?: BookingReasonSlug
  related: string[]
  facts: Fact[]
  faq: Faq[]
  legacyUrl?: string
  seo?: { title?: string; description?: string }
}

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------
export type TeamGroup = 'zahnaerzte' | 'empfang' | 'prophylaxe' | 'assistenz' | 'labor'

export const teamGroups: Record<TeamGroup, { label: string; order: number }> = {
  zahnaerzte: { label: 'Zahnärzte', order: 1 },
  empfang: { label: 'Empfang & Verwaltung', order: 2 },
  prophylaxe: { label: 'Prophylaxe', order: 3 },
  assistenz: { label: 'Zahnmedizinische Fachangestellte', order: 4 },
  labor: { label: 'Zahntechnik', order: 5 },
}

export interface CvEntry {
  year: string
  text: string
}

export interface TeamMember {
  slug: string
  name: string
  role: string
  group: TeamGroup
  order: number
  since?: number
  photo?: Img
  /** short intro text (plain) */
  bio?: string
  /** dentists only */
  cv?: CvEntry[]
  why?: string
  memberships?: string[]
  focus?: string[]
  languages?: string[]
}

// ---------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------
export type PostCategory = 'praxis' | 'ratgeber'

export interface Post {
  slug: string
  title: string
  /** ISO date "YYYY-MM-DD" */
  date: string
  excerpt: string
  cover?: Img
  bodyHtml: string
  category: PostCategory
  outdated: boolean
  legacyUrl?: string
}

// ---------------------------------------------------------------------------
// Generic pages (Impressum, Datenschutz, Barrierefreiheit, …)
// ---------------------------------------------------------------------------
export interface Page {
  slug: string
  title: string
  intro?: string
  bodyHtml: string
  updatedAt?: string
  seo?: { title?: string; description?: string }
}

// ---------------------------------------------------------------------------
// Termin-Assistent
// ---------------------------------------------------------------------------
export interface BookingReason {
  slug: BookingReasonSlug
  label: string
  /** one line under the label */
  description: string
  /** lucide icon name, rendered from a fixed allow-list */
  icon: string
  /** exact appointment type name in Dr. Flex */
  drFlexType: string
  /** who can book this online */
  audience: 'alle' | 'bestand' | 'neu' | 'kinder'
  /** shows the emergency routing first */
  urgent: boolean
  /** what to bring / prepare, plain text lines */
  prepare: string[]
  /** shown before the hand-off, e.g. "Bei starken Schmerzen bitte anrufen" */
  note?: string
  order: number
}

// ---------------------------------------------------------------------------
// Tooth chart ("Wo tut's weh?")
// ---------------------------------------------------------------------------
export type ToothRegionId =
  | 'oben-vorne'
  | 'oben-seitlich'
  | 'oben-hinten'
  | 'unten-vorne'
  | 'unten-seitlich'
  | 'unten-hinten'
  | 'zahnfleisch'
  | 'kiefergelenk'

export interface ToothCause {
  title: string
  text: string
  serviceSlug?: string
}

export interface ToothRegion {
  id: ToothRegionId
  label: string
  /** plain-language location for screen readers and the list alternative */
  where: string
  causes: ToothCause[]
  /** extra hint (e.g. wisdom teeth) */
  hint?: string
}

export interface UrgencyRule {
  id: string
  symptom: string
  level: 'notfall' | 'heute' | 'bald' | 'termin'
  advice: string
}

// ---------------------------------------------------------------------------
// Festzuschuss / Bonusheft
// ---------------------------------------------------------------------------
export interface FestzuschussPeriod {
  /** "YYYY-MM-DD" – applies to treatment plans approved on/after this date */
  validFrom: string
  label: string
  /** percent of the Regelversorgung */
  base: number
  bonus5: number
  bonus10: number
  hardship: number
}

export interface FestzuschussSettings {
  periods: FestzuschussPeriod[]
  /** worked example: cost of the Regelversorgung in EUR (illustrative only) */
  exampleRegelversorgung: number
  exampleLabel: string
  note: string
  sources: Link[]
}

// ---------------------------------------------------------------------------
// Home page + site chrome
// ---------------------------------------------------------------------------
export interface Highlight {
  title: string
  text: string
}

export interface TimelineEntry {
  year: string
  title: string
  text: string
}

export interface HomeContent {
  heroTitle: string
  heroText: string
  heroImage?: Img
  reasonsTitle: string
  servicesTitle: string
  servicesIntro: string
  storyTitle: string
  storyText: string
  timeline: TimelineEntry[]
  storyImage?: Img
  teamTitle: string
  teamText: string
  teamImage?: Img
  labTitle: string
  labText: string
  labImage?: Img
  highlights: Highlight[]
}

export interface Announcement {
  enabled: boolean
  tone: 'info' | 'wichtig'
  text: string
  link?: Link
  /** "YYYY-MM-DD", optional */
  showFrom?: string
  showUntil?: string
}

export interface NavItem {
  label: string
  href: string
  description?: string
  children?: NavItem[]
}

export interface Navigation {
  main: NavItem[]
  footer: { title: string; links: Link[] }[]
}

export interface GalleryImage extends Img {}

export interface Document {
  title: string
  description?: string
  href: string
  /** size for display, e.g. "PDF, 180 KB" */
  meta?: string
}

export interface PatientService {
  title: string
  text: string
  icon: string
}

export interface SiteData {
  practice: Practice
  hours: OpeningHours
  emergency: EmergencyService
  home: HomeContent
  announcement: Announcement
  navigation: Navigation
}

/** Everything the website renders – produced by the CMS adapter or the bundled seed. */
export interface ContentBundle {
  site: SiteData
  services: Service[]
  posts: Post[]
  pages: Page[]
  team: TeamMember[]
  bookingReasons: BookingReason[]
  toothRegions: ToothRegion[]
  urgencyRules: UrgencyRule[]
  festzuschuss: FestzuschussSettings
  documents: Document[]
  patientServices: PatientService[]
  roomGallery: Img[]
  labGallery: Img[]
}
