/**
 * Crawler for https://www.zahnarzt-wanderup.de/
 *
 * Pulls every piece of public content from the existing WordPress site and
 * writes it to /content/crawl as:
 *   - raw/            untouched WP REST API JSON (pages, posts, media, taxonomies, users)
 *   - pages/*.md      one Markdown file per page, with YAML frontmatter
 *   - posts/*.md      one Markdown file per news post, with YAML frontmatter
 *   - media/          every image referenced by a page or post (full size originals)
 *   - site.json       structured extraction (practice, hours, team, doctors, services, nav, ...)
 *   - media.json      media inventory (id, file, alt, caption, dimensions, usage)
 *   - README.md       human-readable inventory
 *
 * Run: bun run crawl   (from repo root)
 */
import { mkdir, writeFile, readFile, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { parseHTML } from 'linkedom'
import TurndownService from 'turndown'
// @ts-expect-error - no types published
import { gfm } from 'turndown-plugin-gfm'

const ORIGIN = 'https://www.zahnarzt-wanderup.de'
const ROOT = path.resolve(import.meta.dir, '../../..')
const OUT = path.join(ROOT, 'content/crawl')
const CACHE = path.resolve(import.meta.dir, '../.cache')
const UA = 'Mozilla/5.0 (compatible; site-migration-crawler/1.0)'

type WPItem = Record<string, any>

// ---------------------------------------------------------------------------
// fetch helpers (with on-disk cache so re-runs are cheap and polite)
// ---------------------------------------------------------------------------
async function cached(key: string, fetcher: () => Promise<string>): Promise<string> {
  const file = path.join(CACHE, key.replace(/[^a-z0-9._-]+/gi, '_'))
  if (existsSync(file)) return readFile(file, 'utf8')
  const body = await fetcher()
  await mkdir(CACHE, { recursive: true })
  await writeFile(file, body)
  return body
}

async function get(url: string): Promise<Response> {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA } })
      if (res.ok) return res
      if (res.status === 404 || res.status === 400) throw new Error(`${res.status} ${url}`)
    } catch (err) {
      if (attempt === 4 || String(err).includes(' 40')) throw err
    }
    await Bun.sleep(500 * attempt)
  }
  throw new Error(`failed ${url}`)
}

const getText = (url: string) => cached(url, async () => (await get(url)).text())

async function wpAll(type: string): Promise<WPItem[]> {
  const items: WPItem[] = []
  for (let page = 1; page < 50; page++) {
    const url = `${ORIGIN}/wp-json/wp/v2/${type}?per_page=100&page=${page}`
    let body: string
    try {
      body = await getText(url)
    } catch {
      break
    }
    const batch = JSON.parse(body)
    if (!Array.isArray(batch) || batch.length === 0) break
    items.push(...batch)
    // NB: WordPress can return short pages (items attached to private posts are
    // filtered out after paging), so keep going until the API returns nothing / 400.
  }
  return items
}

// ---------------------------------------------------------------------------
// text helpers
// ---------------------------------------------------------------------------
const decode = (s: string) => {
  const { document } = parseHTML(`<!doctype html><html><body><div>${s}</div></body></html>`)
  return document.querySelector("div")!.textContent ?? s
}
const clean = (s: string | null | undefined) =>
  (s ?? '')
    .replace(/ /g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim()
const oneLine = (s: string | null | undefined) => clean(s).replace(/\n+/g, ' ')
const titleCase = (s: string) =>
  s
    .toLowerCase()
    .replace(/(^|[\s\-/(„"])(\p{L})/gu, (_m, a, b) => a + b.toUpperCase())
    .replace(/\b(Und|Der|Die|Das|Im|In|Für|Mit|Ohne|Bei|Von|Zu|Zum|Zur)\b/g, (m) => m.toLowerCase())
const yamlStr = (v: unknown) => JSON.stringify(v ?? '')

const turndown = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
  emDelimiter: '*',
})
turndown.use(gfm)
turndown.remove(['script', 'style', 'noscript', 'iframe'])
turndown.addRule('emptyLinks', {
  filter: (node) => node.nodeName === 'A' && !node.textContent?.trim() && !node.querySelector('img'),
  replacement: () => '',
})
turndown.addRule('figure', {
  filter: 'figure',
  replacement: (content) => `\n\n${content.trim()}\n\n`,
})

function htmlToMarkdown(html: string): string {
  return turndown
    .turndown(html)
    .replace(/ /g, ' ')
    .replace(/\*\*\s*\*\*/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// map any size variant (foo-300x200.jpg) back to the original upload (foo.jpg)
const originalOf = (src: string) => src.replace(/-\d+x\d+(?=\.(jpe?g|png|webp|gif)$)/i, '').replace(/-scaled(?=\.)/, '')

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------
async function main() {
  await mkdir(path.join(OUT, 'raw'), { recursive: true })
  await mkdir(path.join(OUT, 'pages'), { recursive: true })
  await mkdir(path.join(OUT, 'posts'), { recursive: true })
  await mkdir(path.join(OUT, 'media'), { recursive: true })

  console.log('→ WP REST API')
  const [pages, posts, media, categories, tags, users] = await Promise.all(
    ['pages', 'posts', 'media', 'categories', 'tags', 'users'].map((t) => wpAll(t)),
  )
  const raw = { pages, posts, media, categories, tags, users }
  for (const [k, v] of Object.entries(raw)) {
    await writeFile(path.join(OUT, 'raw', `${k}.json`), JSON.stringify(v, null, 2))
  }
  console.log(`  pages ${pages.length}, posts ${posts.length}, media ${media.length}`)

  const mediaById = new Map<number, WPItem>(media.map((m) => [m.id, m]))
  const mediaByUrl = new Map<string, WPItem>(media.map((m) => [m.source_url, m]))
  const usage = new Map<string, Set<string>>() // original url -> slugs

  const noteImage = (src: string, slug: string) => {
    const orig = originalOf(src)
    if (!orig.includes('/wp-content/uploads/') && !orig.includes('/wp-content/gallery/')) return
    if (!usage.has(orig)) usage.set(orig, new Set())
    usage.get(orig)!.add(slug)
  }

  // ---- rendered HTML of every URL from the sitemap (menus, footer, widgets, sliders)
  console.log('→ rendered HTML')
  const sitemapIndex = await getText(`${ORIGIN}/sitemap_index.xml`)
  const sitemaps = [...sitemapIndex.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  const urls: string[] = []
  for (const sm of sitemaps) {
    const xml = await getText(sm)
    urls.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))
  }
  const rendered = new Map<string, string>()
  for (const u of urls) rendered.set(u, await getText(u))

  // NextGEN galleries are rendered from shortcodes, so they only exist in the HTML
  const galleries: Record<string, { image: string; title: string; alt: string }[]> = {}
  // downloadable documents (PDF forms etc.)
  const documents = new Map<string, { url: string; label: string; foundOn: Set<string> }>()
  for (const [u, html] of rendered) {
    const slug = u.replace(ORIGIN, '').replace(/^\/|\/$/g, '') || 'home'
    const { document } = parseHTML(html)
    const imgs = [...document.querySelectorAll('.ngg-gallery-thumbnail a[href*="/wp-content/gallery/"]')].map((a) => ({
      image: a.getAttribute('href')!,
      title: a.getAttribute('data-title') ?? a.getAttribute('title') ?? '',
      alt: a.querySelector('img')?.getAttribute('alt') ?? '',
    }))
    if (imgs.length) {
      galleries[slug] = imgs
      for (const i of imgs) noteImage(i.image, `gallery:${slug}`)
    }
    for (const a of document.querySelectorAll('a[href$=".pdf"]')) {
      const href = a.getAttribute('href')!
      const d = documents.get(href) ?? { url: href, label: oneLine(a.textContent), foundOn: new Set<string>() }
      d.foundOn.add(slug)
      documents.set(href, d)
    }
  }

  const homeHtml = rendered.get(`${ORIGIN}/`)!
  const { document: homeDoc } = parseHTML(homeHtml)

  // ---- navigation (primary menu tree)
  const parseMenu = (ul: Element | null): any[] =>
    ul
      ? [...ul.children]
          .filter((li) => li.tagName === 'LI')
          .map((li) => {
            const a = li.querySelector(':scope > a, :scope > .ancestor-wrapper > a')
            return {
              label: oneLine(a?.textContent),
              href: a?.getAttribute('href')?.replace(ORIGIN, '') || '/',
              children: parseMenu(li.querySelector(':scope > ul.sub-menu')),
            }
          })
      : []
  const primaryMenu = parseMenu(homeDoc.querySelector('ul.primary-menu'))
  const footerMenu = [...homeDoc.querySelectorAll('.footer-menu a, #site-footer .menu a')].map((a) => ({
    label: oneLine(a.textContent),
    href: a.getAttribute('href')?.replace(ORIGIN, '') || '/',
  }))

  // footer widgets
  const footerWidgets = [...homeDoc.querySelectorAll('#site-footer .widget, .footer-widgets .widget')].map((w) => ({
    text: clean(w.textContent),
    markdown: htmlToMarkdown(w.innerHTML),
  }))

  // float menu (sticky side buttons)
  const floatMenu = [...homeDoc.querySelectorAll('.fm-link')].map((a) => ({
    label: oneLine(a.querySelector('.fm-label')?.textContent ?? a.textContent),
    href: a.getAttribute('href') ?? '',
  }))

  // home hero slider (Smart Slider 3) – background images incl. focal point
  const abs = (u: string) => (u.startsWith('//') ? `https:${u}` : u)
  const slider = [...homeDoc.querySelectorAll('.n2-ss-slide-background-image')].map((bg) => ({
    alt: bg.getAttribute('data-alt') ?? '',
    focalPoint: { x: Number(bg.getAttribute('data-x') ?? 50), y: Number(bg.getAttribute('data-y') ?? 50) },
    image: abs(bg.querySelector('img')?.getAttribute('src') ?? ''),
  }))
  const sliderImages = slider.map((s) => s.image).filter(Boolean)

  // footer images + social profiles
  const footerImages = [...homeDoc.querySelectorAll('#site-footer img, .footer-widgets img')].map((img) =>
    abs(img.getAttribute('src') ?? ''),
  )
  for (const u of footerImages) if (u) noteImage(u, 'global:footer')
  const social = [...homeDoc.querySelectorAll('a[href*="facebook.com"], a[href*="instagram.com"]')]
    .map((a) => a.getAttribute('href')!)
    .filter((u, i, arr) => arr.indexOf(u) === i)
    .map((url) => ({ network: url.includes('facebook') ? 'facebook' : 'instagram', url }))
  const mapsLink = homeDoc.querySelector('a[href*="google.com/maps"]')?.getAttribute('href') ?? null
  const geo = mapsLink?.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)

  const siteTitle = oneLine(homeDoc.querySelector('.site-title, .site-logo')?.textContent)
  const siteDescription = oneLine(homeDoc.querySelector('.site-description')?.textContent)
  const logo = homeDoc.querySelector('.site-logo img, .custom-logo')?.getAttribute('src') ?? null
  if (logo) noteImage(logo, 'global:logo')
  const favicon = homeDoc.querySelector('link[rel="icon"]')?.getAttribute('href') ?? null
  if (favicon) noteImage(favicon, 'global:favicon')
  for (const u of sliderImages) noteImage(u, 'home:slider')

  // ---- page + post markdown
  console.log('→ markdown')
  const pageIndex: any[] = []
  const writeDoc = async (kind: 'pages' | 'posts', item: WPItem) => {
    const slug: string = item.slug
    const html: string = item.content.rendered
    const { document } = parseHTML(`<!doctype html><html><body>${html}</body></html>`)
    const images = [...document.querySelectorAll('img')].map((img) => {
      const src = img.getAttribute('src') ?? ''
      noteImage(src, `${kind}:${slug}`)
      const idMatch = img.className.match(/wp-image-(\d+)/)
      const m = idMatch ? mediaById.get(Number(idMatch[1])) : mediaByUrl.get(originalOf(src))
      return {
        src: originalOf(src),
        alt: img.getAttribute('alt') || m?.alt_text || '',
        caption: oneLine(img.closest('figure')?.querySelector('figcaption')?.textContent) || null,
        mediaId: m?.id ?? null,
      }
    })
    const links = [...document.querySelectorAll('a[href]')]
      .map((a) => ({ text: oneLine(a.textContent), href: a.getAttribute('href')! }))
      .filter((l) => l.href && !l.href.startsWith('javascript:'))
    const headings = [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => ({
      level: Number(h.tagName[1]),
      text: oneLine(h.textContent),
    }))
    const featured = item.featured_media ? mediaById.get(item.featured_media) : null
    if (featured) noteImage(featured.source_url, `${kind}:${slug}`)

    const md = htmlToMarkdown(html)
    const title = decode(item.title.rendered)
    const excerpt = item.excerpt ? oneLine(decode(item.excerpt.rendered.replace(/<[^>]+>/g, ''))) : ''
    const fm = [
      '---',
      `title: ${yamlStr(title)}`,
      `slug: ${yamlStr(slug)}`,
      `url: ${yamlStr(item.link)}`,
      `wpId: ${item.id}`,
      `type: ${kind === 'pages' ? 'page' : 'post'}`,
      `published: ${yamlStr(item.date)}`,
      `modified: ${yamlStr(item.modified)}`,
      item.author ? `author: ${yamlStr(users.find((u) => u.id === item.author)?.name ?? item.author)}` : null,
      kind === 'posts' ? `categories: ${JSON.stringify(item.categories.map((c: number) => categories.find((x) => x.id === c)?.name))}` : null,
      kind === 'posts' ? `tags: ${JSON.stringify(item.tags.map((c: number) => tags.find((x) => x.id === c)?.name))}` : null,
      featured ? `featuredImage: ${yamlStr(featured.source_url)}` : null,
      excerpt ? `excerpt: ${yamlStr(excerpt)}` : null,
      item.yoast_head_json?.description || item.rank_math?.description
        ? `metaDescription: ${yamlStr(item.yoast_head_json?.description || item.rank_math?.description)}`
        : null,
      `images: ${images.length}`,
      '---',
    ]
      .filter(Boolean)
      .join('\n')
    await writeFile(path.join(OUT, kind, `${slug}.md`), `${fm}\n\n# ${title}\n\n${md}\n`)
    const entry = {
      kind: kind === 'pages' ? 'page' : 'post',
      id: item.id,
      slug,
      title,
      url: item.link,
      published: item.date,
      modified: item.modified,
      excerpt,
      featuredImage: featured?.source_url ?? null,
      headings,
      images,
      links,
      text: clean(document.body.textContent),
      markdownFile: `${kind}/${slug}.md`,
    }
    pageIndex.push(entry)
    return { entry, document }
  }

  const docs = new Map<string, { entry: any; document: Document }>()
  for (const p of pages) docs.set(p.slug, await writeDoc('pages', p))
  for (const p of posts) docs.set(`post:${p.slug}`, await writeDoc('posts', p))

  // also capture the <head> meta of every rendered URL (SEO titles/descriptions)
  const seo = urls.map((u) => {
    const { document } = parseHTML(rendered.get(u)!)
    return {
      url: u,
      title: oneLine(document.querySelector('title')?.textContent),
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? null,
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? null,
    }
  })

  // -------------------------------------------------------------------------
  // structured extraction
  // -------------------------------------------------------------------------
  console.log('→ structured extraction')
  const text = (slug: string) => docs.get(slug)?.entry.text ?? ''

  // ---- team (page "team")
  const team: any[] = []
  {
    const { document } = docs.get('team')!
    let group = ''
    for (const cols of document.querySelectorAll('body > .wp-block-columns')) {
      const img = cols.querySelector('img')
      const h2s = [...cols.querySelectorAll('h2')]
      if (!img && h2s.length === 1) {
        const g = oneLine(h2s[0].textContent)
        if (g && g !== 'UNSER TEAM') group = g
        continue
      }
      if (img && h2s.length) {
        const name = oneLine(h2s[0].textContent)
        if (!name || name === 'UNSER TEAM') continue
        const ps = [...cols.querySelectorAll('p')].map((p) => oneLine(p.textContent)).filter(Boolean)
        const role = oneLine(cols.querySelector('p em')?.textContent) || ps[0] || ''
        const since = ps.join(' ').match(/Seit\s+(\d{4})/)?.[1]
        const email = cols.querySelector('a[href^="mailto:"]')?.getAttribute('href')?.replace('mailto:', '') ?? null
        team.push({
          name,
          role,
          group: titleCase(group).replace('Prohylaxe', 'Prophylaxe'),
          groupRaw: group,
          since: since ? Number(since) : null,
          email,
          photo: originalOf(img.getAttribute('src') ?? ''),
        })
      }
    }
  }

  // ---- doctors (page "zahnaerzte")
  const doctors: any[] = []
  const doctorsGroupPhotos: string[] = []
  {
    const { document } = docs.get('zahnaerzte')!
    const all = [...document.querySelectorAll('h1,h2,h3,h4,p,li,img')]
    let cur: any = null
    let section: string = 'cv'
    // On this page every portrait sits *above* the doctor's name heading,
    // so images are buffered and handed to the next doctor.
    let pending: string[] = []
    for (const el of all) {
      const t = oneLine(el.textContent)
      if (el.tagName === 'IMG') {
        pending.push(originalOf(el.getAttribute('src') ?? ''))
        continue
      }
      if (el.tagName === 'H2' && /^(DR\.|TYARK|JESPER)/.test(t)) {
        // the wide group shot of all three dentists precedes the first portrait
        if (pending.length > 1) doctorsGroupPhotos.push(...pending.slice(0, -1))
        cur = {
          name: titleCase(t),
          title: '',
          photo: pending.at(-1) ?? null,
          cv: [] as { year: string; text: string }[],
          why: '',
          memberships: [] as string[],
          more: [] as string[],
        }
        pending = []
        doctors.push(cur)
        section = 'cv'
        continue
      }
      if (!cur) continue
      if (/^H[2-4]$/.test(el.tagName)) {
        if (/^ZAHNARZT$/i.test(t)) cur.title = 'Zahnarzt'
        else if (/Warum bin ich Zahnarzt/i.test(t)) section = 'why'
        else if (/Mitgliedschaften/i.test(t)) section = 'memberships'
        else if (/WEITERES/i.test(t)) section = 'more'
        continue
      }
      if (el.tagName !== 'P' && el.tagName !== 'LI') continue
      if (!t) continue
      if (section === 'cv') {
        const m = t.match(/^((?:Seit\s+)?(?:\w+\s+)?\d{4}(?:\s*[-–]\s*\d{4})?)\s+(.*)$/)
        if (m) cur.cv.push({ year: m[1].replace(/\s*[-–]\s*/, '–'), text: m[2] })
        else cur.cv.push({ year: '', text: t })
      } else if (section === 'why') cur.why = [cur.why, t].filter(Boolean).join('\n\n')
      else if (section === 'memberships') cur.memberships.push(...t.split(/(?<=\))\s+|(?<=\.)\s+/).filter(Boolean))
      else if (section === 'more') cur.more.push(t)
    }
  }

  // ---- contact / hours / legal
  const contactText = text('kontakt')
  const impressumText = text('impressum')
  const homeText = text('home')
  const hoursSentence = (homeText.match(/Praxiszeiten:[^\n]+/) ?? [''])[0]

  const impressum = {
    markdownFile: 'pages/impressum.md',
    text: impressumText,
  }

  // ---- services (Leistungen) – pages listed under the "Leistungen" menu
  const leistungenMenu = primaryMenu.find((m) => /leistungen/i.test(m.label))
  const serviceSlugs = (leistungenMenu?.children ?? [])
    .map((c: any) => c.href.replace(/^\/|\/$/g, ''))
    .filter(Boolean)
  const services = serviceSlugs
    .map((slug: string) => {
      const d = docs.get(slug)
      if (!d) return null
      const firstP = [...d.document.querySelectorAll('p')].map((p) => oneLine(p.textContent)).find((t) => t.length > 80)
      return {
        slug,
        title: d.entry.title,
        menuLabel: leistungenMenu.children.find((c: any) => c.href.includes(slug))?.label,
        summary: firstP ?? '',
        headings: d.entry.headings.map((h: any) => h.text),
        images: d.entry.images.map((i: any) => i.src),
        markdownFile: d.entry.markdownFile,
        wordCount: d.entry.text.split(/\s+/).length,
      }
    })
    .filter(Boolean)

  // ---- media inventory + download of everything that is actually used
  console.log('→ media download')
  const mediaInventory: any[] = []
  for (const [url, used] of usage) {
    const m = mediaByUrl.get(url)
    const file = decodeURIComponent(url.split(/\/wp-content\/(?:uploads\/|(?=gallery\/))/)[1] ?? path.basename(url)).replace(/\//g, '_')
    const dest = path.join(OUT, 'media', file)
    let ok = existsSync(dest)
    if (!ok) {
      try {
        const res = await get(url)
        await writeFile(dest, Buffer.from(await res.arrayBuffer()))
        ok = true
      } catch (err) {
        console.warn('  ! could not download', url)
      }
    }
    mediaInventory.push({
      file: ok ? `media/${file}` : null,
      url,
      wpId: m?.id ?? null,
      title: m ? decode(m.title?.rendered ?? '') : null,
      alt: m?.alt_text || null,
      caption: m?.caption?.rendered ? oneLine(decode(m.caption.rendered.replace(/<[^>]+>/g, ''))) : null,
      width: m?.media_details?.width ?? null,
      height: m?.media_details?.height ?? null,
      mime: m?.mime_type ?? null,
      bytes: ok ? (await stat(dest)).size : null,
      usedIn: [...used].sort(),
    })
  }
  mediaInventory.sort((a, b) => a.url.localeCompare(b.url))
  await writeFile(path.join(OUT, 'media.json'), JSON.stringify(mediaInventory, null, 2))

  // ---- documents (PDF forms)
  await mkdir(path.join(OUT, 'documents'), { recursive: true })
  const documentList: any[] = []
  for (const d of documents.values()) {
    const name = decodeURIComponent(path.basename(d.url))
    const dest = path.join(OUT, 'documents', name)
    if (!existsSync(dest)) {
      try {
        const res = await get(d.url)
        await writeFile(dest, Buffer.from(await res.arrayBuffer()))
      } catch {
        console.warn('  ! could not download', d.url)
      }
    }
    documentList.push({ url: d.url, label: d.label, file: `documents/${name}`, foundOn: [...d.foundOn].sort() })
  }

  // ---- assemble site.json
  const site = {
    crawledAt: new Date().toISOString(),
    source: ORIGIN,
    cms: {
      platform: 'WordPress',
      theme: 'twentytwenty + twentig',
      seo: 'Rank Math',
      plugins: ['contact-form-7', 'dr-flex', 'float-menu', 'mp-timetable', 'smart-slider-3', 'twentig', 'ultimate-addons-for-gutenberg'],
    },
    site: { title: siteTitle, description: siteDescription, logo, favicon },
    practice: {
      name: 'Zahnarztpraxis Dr. Peter Hansen & Partner',
      shortName: 'Dr. Peter Hansen & Partner',
      claim: 'Zahnheilkunde für Schleswig-Flensburg',
      foundedYears: 50,
      employees: 16,
      address: { street: 'Süderweg 3', postalCode: '24997', city: 'Wanderup', region: 'Kreis Schleswig-Flensburg', state: 'Schleswig-Holstein', country: 'DE' },
      phone: { display: '04606 – 9520 0', e164: '+49460695200' },
      fax: { display: '04606 – 95 20 20', e164: '+494606952020' },
      email: 'info@zahnarzt-wanderup.de',
      website: ORIGIN,
      geo: geo ? { lat: Number(geo[1]), lng: Number(geo[2]), source: mapsLink } : null,
      social,
      evidence: { kontakt: contactText.slice(0, 600) },
    },
    hours: {
      sentence: hoursSentence,
      weekly: [
        { day: 'Montag', opens: '08:00', closes: '20:00' },
        { day: 'Dienstag', opens: '08:00', closes: '20:00' },
        { day: 'Mittwoch', opens: '08:00', closes: '20:00' },
        { day: 'Donnerstag', opens: '08:00', closes: '20:00' },
        { day: 'Freitag', opens: '08:00', closes: '15:00' },
        { day: 'Samstag', opens: null, closes: null },
        { day: 'Sonntag', opens: null, closes: null },
      ],
    },
    emergency: {
      note: 'Zahnärztlicher Notdienst Schleswig-Holstein – einheitliche Rufnummer, ermittelt die diensthabende Praxis per Postleitzahl.',
      phone: { display: '0431 260926 969', e164: '+49431260926969' },
      url: 'https://www.zahnaerztlicher-notdienst-sh.de/',
      source: 'https://www.zahnaerzte-sh.de/einheitliche-notdienstrufnummer/',
    },
    booking: {
      provider: 'Dr. Flex',
      profileUrl: 'https://dr-flex.de/Zahnheilkunde/Wanderup/24997/S%C3%BCderweg/Dr._Peter_Hansen_Partner',
      embedScript: 'https://dr-flex.de/booking/website-plugin-api/v1/embed-script/55151.js',
      embedNote:
        'The current embed is served through the WordPress plugin proxy (/?rest_route=/drflex/...). A non-WordPress site needs the generic Dr. Flex snippet or a link to the public profile.',
      appointmentTypes: [
        'Kontrolle / Vorsorge - Bestandspatient',
        'Schmerzen und Beschwerden',
        'Kinderprophylaxe (6-17 Jahre)',
        'Professionelle Zahnreinigung - Bestandspatient',
        'Vorsorge Neu-Patient',
        'Zweitmeinung',
      ],
    },
    navigation: { primary: primaryMenu, footer: footerMenu, floatMenu },
    footerWidgets,
    homeSlider: { slides: slider },
    footerImages,
    galleries,
    documents: documentList,
    doctors,
    doctorsGroupPhotos,
    team,
    services,
    posts: pageIndex
      .filter((p) => p.kind === 'post')
      .map(({ text: _t, links: _l, ...rest }) => rest)
      .sort((a, b) => b.published.localeCompare(a.published)),
    pages: pageIndex.filter((p) => p.kind === 'page').map(({ text: _t, links: _l, ...rest }) => rest),
    impressum,
    seo,
    taxonomies: {
      categories: categories.map((c) => ({ id: c.id, slug: c.slug, name: decode(c.name), count: c.count })),
      tags: tags.map((c) => ({ id: c.id, slug: c.slug, name: decode(c.name), count: c.count })),
    },
    authors: users.map((u) => ({ id: u.id, slug: u.slug, name: u.name })),
    stats: {
      pages: pages.length,
      posts: posts.length,
      mediaLibrary: media.length,
      mediaUsed: mediaInventory.length,
      urlsInSitemap: urls.length,
    },
  }
  await writeFile(path.join(OUT, 'site.json'), JSON.stringify(site, null, 2))
  await writeFile(path.join(OUT, 'pages-index.json'), JSON.stringify(pageIndex, null, 2))

  // ---- README inventory
  const readme = [
    '# Crawl of zahnarzt-wanderup.de',
    '',
    `Crawled ${site.crawledAt} from ${ORIGIN} via the public WordPress REST API and the rendered HTML of all ${urls.length} sitemap URLs.`,
    'Regenerate with `bun run crawl` from the repo root.',
    '',
    '## Files',
    '',
    '| Path | Contents |',
    '|---|---|',
    '| `site.json` | Structured extraction: practice, hours, emergency, booking, navigation, doctors, team, services, posts, pages, SEO, taxonomies |',
    '| `pages-index.json` | Every page/post with headings, images, links and plain text |',
    '| `media.json` | Inventory of every image used on the site (alt, caption, size, where used) |',
    '| `pages/*.md` | Each page as Markdown with frontmatter |',
    '| `posts/*.md` | Each news post as Markdown with frontmatter |',
    '| `media/` | Original files of all used images |',
    '| `raw/` | Untouched WP REST API responses |',
    '',
    `## Pages (${pages.length})`,
    '',
    ...pages
      .slice()
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .map((p) => `- [${decode(p.title.rendered)}](pages/${p.slug}.md) — ${p.link}`),
    '',
    `## Posts (${posts.length})`,
    '',
    ...posts.map((p) => `- ${p.date.slice(0, 10)} [${decode(p.title.rendered)}](posts/${p.slug}.md)`),
    '',
    `## Team (${team.length}) and doctors (${doctors.length})`,
    '',
    ...doctors.map((d) => `- **${d.name}** — ${d.title}`),
    ...team.map((t) => `- ${t.name} — ${t.role} (${t.group}${t.since ? `, seit ${t.since}` : ''})`),
    '',
    `## Media`,
    '',
    `${mediaInventory.length} images used on pages/posts (of ${media.length} in the WP media library).`,
    `${mediaInventory.filter((m) => !m.alt).length} of them have no alt text (accessibility gap to fix in the rebuild).`,
    '',
  ].join('\n')
  await writeFile(path.join(OUT, 'README.md'), readme)

  console.log(`✓ done → ${path.relative(ROOT, OUT)}`)
  console.log(`  team ${team.length}, doctors ${doctors.length}, services ${services.length}, media used ${mediaInventory.length}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
