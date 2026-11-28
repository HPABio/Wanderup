/**
 * Seeds the CMS with the curated content from packages/content (built from the crawl of the old site).
 *
 *   bun run --cwd apps/cms seed          → fills an empty database
 *   bun run --cwd apps/cms seed --fresh  → deletes existing content first (users are kept)
 *
 * Uploads every referenced image once, converts Markdown to Lexical, wires relationships
 * (related services, tooth-chart causes) and fills all globals. Creates an initial admin user
 * from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD if no user exists yet.
 */
import path from 'node:path'
import { existsSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import {
  CRAWL_DOCUMENTS_DIR,
  CRAWL_MEDIA_DIR,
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
} from '@wanderup/content/seed'

const fresh = process.argv.includes('--fresh')
const payload = await getPayload({ config })
const log = (...a: unknown[]) => payload.logger.info(a.join(' '))
const editorConfig = await editorConfigFactory.default({ config: payload.config })
const md = (markdown: string) =>
  // inline images in Markdown cannot become uploads automatically – they are dropped here
  convertMarkdownToLexical({ editorConfig, markdown: markdown.replace(/^!\[[^\]]*\]\([^)]*\)\s*$/gm, '') })
const values = (list?: string[]) => (list ?? []).map((value) => ({ value }))

// ---------------------------------------------------------------- reset
const collections = ['services', 'team', 'posts', 'pages', 'booking-reasons', 'tooth-regions', 'urgency-rules', 'documents', 'media'] as const
if (fresh) {
  for (const c of collections) {
    await payload.delete({ collection: c, where: { id: { exists: true } } })
    log(`cleared ${c}`)
  }
} else {
  const existing = await payload.count({ collection: 'services' })
  if (existing.totalDocs > 0) {
    log('Content already exists. Run with --fresh to replace it.')
    process.exit(0)
  }
}

// ---------------------------------------------------------------- media
type Id = number
const mediaIds = new Map<string, Id>()
async function image(file?: string, alt = '', focal?: { x?: number; y?: number }): Promise<Id | undefined> {
  if (!file) return undefined
  if (mediaIds.has(file)) return mediaIds.get(file)
  const filePath = path.join(CRAWL_MEDIA_DIR, file)
  if (!existsSync(filePath)) {
    log(`! missing image ${file}`)
    return undefined
  }
  const doc = await payload.create({
    collection: 'media',
    data: { alt: alt || file, ...(focal?.x !== undefined ? { focalX: focal.x, focalY: focal.y } : {}) },
    filePath,
  })
  mediaIds.set(file, doc.id as Id)
  return doc.id as Id
}

// ---------------------------------------------------------------- services
const services = loadServices()
const serviceIds = new Map<string, Id>()
for (const s of services) {
  const doc = await payload.create({
    collection: 'services',
    data: {
      title: s.title,
      menuTitle: s.menuTitle,
      slug: s.slug,
      category: s.category,
      order: s.order,
      summary: s.summary,
      intro: s.intro,
      body: md(s.body),
      image: await image(s.image, s.imageAlt),
      bookingReason: s.bookingReason,
      facts: s.facts,
      faq: s.faq.map((f) => ({ q: f.q, a: md(f.a) })),
      legacyUrl: s.legacyUrl,
    },
  })
  serviceIds.set(s.slug, doc.id as Id)
}
for (const s of services) {
  const related = s.related.map((r) => serviceIds.get(r)).filter((x): x is Id => x !== undefined)
  if (related.length) await payload.update({ collection: 'services', id: serviceIds.get(s.slug)!, data: { related } })
}
log(`services: ${services.length}`)

// ---------------------------------------------------------------- team
for (const m of team) {
  await payload.create({
    collection: 'team',
    data: {
      name: m.name,
      slug: m.slug,
      role: m.role,
      group: m.group,
      order: m.order,
      since: m.since,
      photo: await image(m.photo?.src, m.photo?.alt),
      bio: m.bio,
      cv: m.cv,
      why: m.why,
      memberships: values(m.memberships),
      focus: values(m.focus),
    },
  })
}
log(`team: ${team.length}`)

// ---------------------------------------------------------------- posts & pages
const posts = loadPosts()
for (const p of posts) {
  await payload.create({
    collection: 'posts',
    data: {
      title: p.title,
      slug: p.slug,
      date: `${p.date}T12:00:00.000Z`,
      category: p.category,
      outdated: p.outdated,
      excerpt: p.excerpt,
      cover: await image(p.cover, p.coverAlt),
      body: md(p.body),
      legacyUrl: p.legacyUrl,
    },
  })
}
for (const p of loadPages()) {
  await payload.create({ collection: 'pages', data: { title: p.title, slug: p.slug, intro: p.intro, body: md(p.body) } })
}
log(`posts: ${posts.length}`)

// ---------------------------------------------------------------- interactive
for (const r of bookingReasons) {
  await payload.create({ collection: 'booking-reasons', data: { ...r, icon: r.icon as 'Zap', prepare: values(r.prepare) } })
}
for (const r of toothRegions) {
  await payload.create({
    collection: 'tooth-regions',
    data: {
      label: r.label,
      regionId: r.id,
      where: r.where,
      hint: r.hint,
      causes: r.causes.map((c) => ({ title: c.title, text: c.text, service: c.serviceSlug ? serviceIds.get(c.serviceSlug) : undefined })),
    },
  })
}
for (const [i, r] of urgencyRules.entries()) {
  await payload.create({ collection: 'urgency-rules', data: { symptom: r.symptom, ruleId: r.id, level: r.level, advice: r.advice, order: i + 1 } })
}
for (const d of documents) {
  const name = decodeURIComponent(path.basename(d.href))
  const filePath = path.join(CRAWL_DOCUMENTS_DIR, name)
  if (existsSync(filePath)) await payload.create({ collection: 'documents', data: { title: d.title, description: d.description, showOnServicePage: true }, filePath })
}

// ---------------------------------------------------------------- globals
await payload.updateGlobal({ slug: 'practice', data: { ...practice, languages: values(practice.languages) } })
await payload.updateGlobal({
  slug: 'hours',
  data: { ...hours, weekly: hours.weekly.map((d) => ({ ...d, day: String(d.day) as '0' })), exceptions: hours.exceptions },
})
await payload.updateGlobal({ slug: 'emergency', data: emergency })
await payload.updateGlobal({ slug: 'announcement', data: announcement })
await payload.updateGlobal({
  slug: 'home',
  data: {
    ...home,
    heroImage: await image(home.heroImage?.src, home.heroImage?.alt, { x: home.heroImage?.focalX, y: home.heroImage?.focalY }),
    storyImage: await image(home.storyImage?.src, home.storyImage?.alt),
    teamImage: await image(home.teamImage?.src, home.teamImage?.alt, { x: home.teamImage?.focalX, y: home.teamImage?.focalY }),
    labImage: await image(home.labImage?.src, home.labImage?.alt),
  },
})
await payload.updateGlobal({
  slug: 'navigation',
  data: {
    main: navigation.main.map((n) => ({ label: n.label, href: n.href, children: n.children ?? [] })),
    footer: navigation.footer,
  },
})
await payload.updateGlobal({ slug: 'festzuschuss', data: festzuschussSettings })
await payload.updateGlobal({ slug: 'patient-services', data: { items: patientServices.map((i) => ({ ...i, icon: i.icon as 'Zap' })) } })
const gallery = async (list: { src: string; alt: string }[]) =>
  (await Promise.all(list.map((g) => image(g.src, g.alt)))).filter((x): x is Id => x !== undefined)
await payload.updateGlobal({ slug: 'galleries', data: { rooms: await gallery(roomGallery), lab: await gallery(labGallery) } })
log(`media uploaded: ${mediaIds.size}`)

// ---------------------------------------------------------------- first admin
const users = await payload.count({ collection: 'users' })
if (users.totalDocs === 0) {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@example.com'
  const password = process.env.SEED_ADMIN_PASSWORD || randomBytes(9).toString('base64url')
  await payload.create({ collection: 'users', data: { email, password, name: 'Administration', role: 'admin' } })
  log(`created admin user ${email}${process.env.SEED_ADMIN_PASSWORD ? '' : ` with password: ${password}`}`)
}

log('Seed complete.')
process.exit(0)
