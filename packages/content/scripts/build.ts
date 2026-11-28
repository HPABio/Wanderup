/**
 * Compiles the seed content into the website's bundled fallback data.
 *
 *   bun run --cwd packages/content build
 *
 * 1. reads the curated seed (TypeScript modules + Markdown files in packages/content/seed)
 * 2. converts every referenced image from content/crawl/media to WebP (800 w / 1600 w)
 *    into apps/web/public/media and records its dimensions
 * 3. renders Markdown to HTML (inline /media/*.jpg references → optimized WebP)
 * 4. copies the PDF forms to apps/web/public/documents
 * 5. writes packages/content/generated/site-data.json in the frontend's types
 *
 * The website uses this file whenever the CMS is not configured or not reachable,
 * so it can be built, previewed and deployed on its own.
 */
import { copyFileSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { Marked } from 'marked'
import sharp from 'sharp'
import {
  CRAWL_DOCUMENTS_DIR,
  CRAWL_MEDIA_DIR,
  PACKAGE_ROOT,
  REPO_ROOT,
  announcement,
  bookingReasons,
  documents,
  emergency,
  festzuschussSettings,
  home,
  hours,
  labGallery,
  loadPages,
  loadPosts,
  loadServices,
  navigation,
  patientServices,
  practice,
  roomGallery,
  team,
  toothRegions,
  urgencyRules,
} from '../src/seed/index'
import type { Img, Page, Post, Service, TeamMember } from '../src/types'

const WEB_PUBLIC = path.join(REPO_ROOT, 'apps/web/public')
const MEDIA_OUT = path.join(WEB_PUBLIC, 'media')
const DOCS_OUT = path.join(WEB_PUBLIC, 'documents')
const GENERATED = path.join(PACKAGE_ROOT, 'generated')
const WIDTHS = [800, 1600] as const

mkdirSync(MEDIA_OUT, { recursive: true })
mkdirSync(DOCS_OUT, { recursive: true })
mkdirSync(GENERATED, { recursive: true })

const baseName = (file: string) => file.replace(/\.(jpe?g|png|webp|gif)$/i, '')

interface Processed {
  src: string
  srcSet: string
  width: number
  height: number
}
const cache = new Map<string, Processed>()

async function processImage(file: string): Promise<Processed> {
  const hit = cache.get(file)
  if (hit) return hit
  const input = path.join(CRAWL_MEDIA_DIR, file)
  if (!existsSync(input)) throw new Error(`Image not found in crawl: ${file}`)
  const meta = await sharp(input).metadata()
  const ow = meta.width ?? 1600
  const oh = meta.height ?? 1000
  const base = baseName(file)
  const candidates: string[] = []
  for (const w of WIDTHS) {
    const width = Math.min(w, ow)
    const out = path.join(MEDIA_OUT, `${base}-${w}.webp`)
    if (!existsSync(out) || statSync(out).mtimeMs < statSync(input).mtimeMs) {
      await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out)
    }
    candidates.push(`/media/${base}-${w}.webp ${width}w`)
  }
  const result: Processed = {
    src: `/media/${base}-1600.webp`,
    srcSet: candidates.join(', '),
    width: ow,
    height: oh,
  }
  cache.set(file, result)
  return result
}

async function img(src: string | undefined, alt = '', extra: Partial<Img> = {}): Promise<Img | undefined> {
  if (!src) return undefined
  const p = await processImage(src)
  return { ...extra, src: p.src, srcSet: p.srcSet, width: p.width, height: p.height, alt }
}

// Markdown → HTML; inline images point to the optimized WebP, external links open safely
const marked = new Marked({ gfm: true, breaks: true })
async function md(markdown: string): Promise<string> {
  let source = markdown
  for (const m of markdown.matchAll(/\/media\/([^)\s"]+\.(?:jpe?g|png|webp))/gi)) {
    const p = await processImage(m[1])
    source = source.replaceAll(`/media/${m[1]}`, p.src)
  }
  let html = await marked.parse(source)
  html = html
    .replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" rel="noopener" target="_blank"')
    .replace(/<img /g, '<img loading="lazy" decoding="async" ')
  return html.trim()
}

async function main() {
  // ---- services
  const services: Service[] = []
  for (const s of loadServices()) {
    services.push({
      slug: s.slug,
      title: s.title,
      menuTitle: s.menuTitle ?? s.title,
      category: s.category,
      order: s.order,
      summary: s.summary,
      intro: s.intro,
      bodyHtml: await md(s.body),
      image: await img(s.image, s.imageAlt ?? ''),
      bookingReason: s.bookingReason,
      related: s.related,
      facts: s.facts,
      faq: await Promise.all(s.faq.map(async (f) => ({ q: f.q, a: await md(f.a) }))),
      legacyUrl: s.legacyUrl,
      seo: { description: s.summary },
    })
  }

  // ---- posts
  const posts: Post[] = []
  for (const p of loadPosts()) {
    posts.push({
      slug: p.slug,
      title: p.title,
      date: p.date,
      excerpt: p.excerpt,
      cover: await img(p.cover, p.coverAlt ?? ''),
      bodyHtml: await md(p.body),
      category: p.category,
      outdated: p.outdated,
      legacyUrl: p.legacyUrl,
    })
  }

  // ---- pages
  const pages: Page[] = []
  for (const p of loadPages()) {
    pages.push({ slug: p.slug, title: p.title, intro: p.intro, updatedAt: p.updatedAt, bodyHtml: await md(p.body) })
  }

  // ---- people
  const people: TeamMember[] = []
  for (const m of team) {
    people.push({ ...m, photo: m.photo ? await img(m.photo.src, m.photo.alt) : undefined })
  }

  // ---- site
  const site = {
    practice,
    hours,
    emergency,
    announcement,
    navigation,
    home: {
      ...home,
      heroImage: await img(home.heroImage?.src, home.heroImage?.alt, { focalX: home.heroImage?.focalX, focalY: home.heroImage?.focalY }),
      storyImage: await img(home.storyImage?.src, home.storyImage?.alt),
      teamImage: await img(home.teamImage?.src, home.teamImage?.alt, { focalX: home.teamImage?.focalX, focalY: home.teamImage?.focalY }),
      labImage: await img(home.labImage?.src, home.labImage?.alt),
    },
  }

  const gallery = async (list: { src: string; alt: string }[]) =>
    (await Promise.all(list.map((g) => img(g.src, g.alt)))).filter(Boolean) as Img[]

  // ---- documents
  for (const d of documents) {
    const name = decodeURIComponent(path.basename(d.href))
    const from = path.join(CRAWL_DOCUMENTS_DIR, name)
    if (existsSync(from)) copyFileSync(from, path.join(DOCS_OUT, name))
  }
  const apa = path.join(CRAWL_DOCUMENTS_DIR, 'ApaCare.pdf')
  if (existsSync(apa)) copyFileSync(apa, path.join(DOCS_OUT, 'ApaCare.pdf'))

  const data = {
    generatedAt: new Date().toISOString(),
    site,
    services,
    posts,
    pages,
    team: people,
    bookingReasons,
    toothRegions,
    urgencyRules,
    festzuschuss: festzuschussSettings,
    documents,
    patientServices,
    roomGallery: await gallery(roomGallery),
    labGallery: await gallery(labGallery),
  }
  writeFileSync(path.join(GENERATED, 'site-data.json'), JSON.stringify(data, null, 2))
  console.log(
    `✓ site-data.json: ${services.length} services, ${posts.length} posts, ${pages.length} pages, ${people.length} people, ${cache.size} images`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
