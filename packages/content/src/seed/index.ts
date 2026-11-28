/**
 * Seed source loader (Node/Bun only – reads files from disk).
 *
 * Used by:
 *  - packages/content/scripts/build.ts → generates the bundled fallback data for the website
 *  - apps/cms/src/seed → imports everything into Payload
 *
 * Images are referenced by filename in content/crawl/media.
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'
import type { BookingReasonSlug, Fact, PostCategory, ServiceCategory } from '../types'

export * from './site'
export * from './people'
export * from './interactive'

const here = path.dirname(fileURLToPath(import.meta.url))
export const PACKAGE_ROOT = path.resolve(here, '../..')
export const REPO_ROOT = path.resolve(PACKAGE_ROOT, '../..')
export const SEED_DIR = path.join(PACKAGE_ROOT, 'seed')
export const CRAWL_MEDIA_DIR = path.join(REPO_ROOT, 'content/crawl/media')
export const CRAWL_DOCUMENTS_DIR = path.join(REPO_ROOT, 'content/crawl/documents')

export interface SeedService {
  slug: string
  title: string
  menuTitle: string
  category: ServiceCategory
  order: number
  summary: string
  intro: string
  image?: string
  imageAlt?: string
  bookingReason?: BookingReasonSlug
  related: string[]
  facts: Fact[]
  faq: { q: string; a: string }[]
  legacyUrl?: string
  /** markdown */
  body: string
}

export interface SeedPost {
  slug: string
  title: string
  date: string
  excerpt: string
  cover?: string
  coverAlt?: string
  category: PostCategory
  outdated: boolean
  legacyUrl?: string
  body: string
}

export interface SeedPage {
  slug: string
  title: string
  intro?: string
  updatedAt?: string
  body: string
}

function readMarkdownDir<T>(dir: string): (T & { body: string })[] {
  const full = path.join(SEED_DIR, dir)
  return readdirSync(full)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const raw = readFileSync(path.join(full, file), 'utf8')
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
      if (!match) throw new Error(`Missing frontmatter in ${dir}/${file}`)
      const data = parse(match[1]) as T
      return { ...data, body: match[2].trim() }
    })
}

const asIsoDate = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? ''))

export function loadServices(): SeedService[] {
  return readMarkdownDir<SeedService>('services')
    .map((s) => ({
      ...s,
      related: s.related ?? [],
      facts: s.facts ?? [],
      faq: s.faq ?? [],
    }))
    .sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order)
}

export function loadPosts(): SeedPost[] {
  return readMarkdownDir<SeedPost>('posts')
    .map((p) => ({ ...p, date: asIsoDate(p.date), outdated: !!p.outdated }))
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function loadPages(): SeedPage[] {
  return readMarkdownDir<SeedPage>('pages').map((p) => ({ ...p, updatedAt: p.updatedAt ? asIsoDate(p.updatedAt) : undefined }))
}

/** every image filename referenced anywhere in the seed (for media processing / upload) */
export function referencedImages(): string[] {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const files = new Set<string>()
  const add = (f?: string) => f && files.add(f)
  for (const s of loadServices()) {
    add(s.image)
    for (const m of s.body.matchAll(/\/media\/([^)\s"]+)/g)) add(m[1])
  }
  for (const p of loadPosts()) {
    add(p.cover)
    for (const m of p.body.matchAll(/\/media\/([^)\s"]+)/g)) add(m[1])
  }
  return [...files]
}
