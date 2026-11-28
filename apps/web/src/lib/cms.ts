/**
 * Payload CMS adapter: reads the REST API and normalizes documents into the shared frontend types
 * (packages/content/src/types.ts). Field names in apps/cms mirror those types, so mapping stays thin.
 */
import type {
  BookingReason,
  ContentBundle,
  DayHours,
  Img,
  NavItem,
  Post,
  Practice,
  Service,
  TeamMember,
  ToothRegion,
  UrgencyRule,
  Weekday,
} from '@wanderup/content/types'

type Doc = Record<string, any>

export async function fetchFromCms(baseUrl: string): Promise<ContentBundle> {
  const api = baseUrl.replace(/\/$/, '')
  // public origin for image URLs (the website may reach the CMS internally under another name)
  const publicOrigin = (process.env.PUBLIC_CMS_URL ?? api).replace(/\/$/, '')

  const get = async (path: string): Promise<any> => {
    const res = await fetch(`${api}/api/${path}`, { signal: AbortSignal.timeout(5000), headers: { accept: 'application/json' } })
    if (!res.ok) throw new Error(`${path} → HTTP ${res.status}`)
    return res.json()
  }
  const list = async (collection: string, query = '') => ((await get(`${collection}?limit=500&depth=1${query}`)).docs ?? []) as Doc[]
  const global = (slug: string) => get(`globals/${slug}?depth=1`) as Promise<Doc>

  const abs = (u?: string) => (!u ? '' : /^https?:/.test(u) ? u : `${publicOrigin}${u}`)
  const img = (m: Doc | number | null | undefined, altFallback = ''): Img | undefined => {
    if (!m || typeof m !== 'object' || !m.url) return undefined
    const sizes = Object.values(m.sizes ?? {}).filter((s: any) => s?.url && s?.width) as { url: string; width: number }[]
    return {
      src: abs(m.sizes?.hero?.url ?? m.url),
      srcSet: sizes.length ? sizes.sort((a, b) => a.width - b.width).map((s) => `${abs(s.url)} ${s.width}w`).join(', ') : undefined,
      alt: m.alt ?? altFallback,
      width: m.width,
      height: m.height,
      focalX: m.focalX ?? undefined,
      focalY: m.focalY ?? undefined,
      caption: m.caption ?? undefined,
    }
  }
  const strings = (arr?: { value?: string }[]) => (arr ?? []).map((x) => x.value ?? '').filter(Boolean)
  const isoDay = (d?: string) => (d ? String(d).slice(0, 10) : undefined)
  // Payload returns null for empty optional fields; the frontend types use undefined
  const clean = <T,>(o: T): T => JSON.parse(JSON.stringify(o, (_k, v) => (v === null ? undefined : v)))

  const [services, team, posts, pages, reasons, regions, rules, docs, practice, hours, emergency, home, announcement, navigation, festzuschuss, patientServices, galleries] =
    await Promise.all([
      list('services', '&sort=order'),
      list('team', '&sort=order'),
      list('posts', '&sort=-date'),
      list('pages'),
      list('booking-reasons', '&sort=order'),
      list('tooth-regions'),
      list('urgency-rules', '&sort=order'),
      list('documents'),
      global('practice'),
      global('hours'),
      global('emergency'),
      global('home'),
      global('announcement'),
      global('navigation'),
      global('festzuschuss'),
      global('patient-services'),
      global('galleries'),
    ])

  const serviceSlugById = new Map(services.map((s) => [s.id, s.slug]))

  const bundle: ContentBundle = {
    site: {
      practice: clean({
        ...practice,
        languages: strings(practice.languages),
        social: practice.social ?? [],
        booking: { provider: 'drflex', ...practice.booking },
      }) as unknown as Practice,
      hours: {
        weekly: (hours.weekly ?? []).map(
          (d: Doc): DayHours => clean({ day: Number(d.day) as Weekday, open: !!d.open, from: d.from, to: d.to, from2: d.from2, to2: d.to2, note: d.note }),
        ),
        exceptions: (hours.exceptions ?? []).map((e: Doc) =>
          clean({ from: isoDay(e.from)!, to: isoDay(e.to)!, label: e.label, closed: e.closed !== false, opens: e.opens, closes: e.closes }),
        ),
        closedOnPublicHolidays: hours.closedOnPublicHolidays !== false,
        note: hours.note ?? undefined,
      },
      emergency: clean(emergency) as any,
      home: clean({
        ...home,
        heroImage: img(home.heroImage),
        storyImage: img(home.storyImage),
        teamImage: img(home.teamImage),
        labImage: img(home.labImage),
        timeline: home.timeline ?? [],
        highlights: home.highlights ?? [],
      }) as any,
      announcement: clean({
        enabled: !!announcement.enabled,
        tone: announcement.tone ?? 'info',
        text: announcement.text ?? '',
        link: announcement.link?.href ? announcement.link : undefined,
        showFrom: isoDay(announcement.showFrom),
        showUntil: isoDay(announcement.showUntil),
      }),
      navigation: {
        main: (navigation.main ?? []).map((n: Doc): NavItem => clean({ label: n.label, href: n.href, children: n.children?.length ? n.children : undefined })),
        footer: (navigation.footer ?? []).map((f: Doc) => ({ title: f.title, links: f.links ?? [] })),
      },
    },
    services: services.map(
      (s): Service =>
        clean({
          slug: s.slug,
          title: s.title,
          menuTitle: s.menuTitle || s.title,
          category: s.category,
          order: s.order ?? 0,
          summary: s.summary ?? '',
          intro: s.intro ?? '',
          bodyHtml: s.bodyHtml ?? '',
          image: img(s.image),
          bookingReason: s.bookingReason ?? undefined,
          related: (s.related ?? []).map((r: Doc | number) => (typeof r === 'object' ? r.slug : serviceSlugById.get(r))).filter(Boolean),
          facts: (s.facts ?? []).map((f: Doc) => ({ label: f.label, value: f.value })),
          faq: (s.faq ?? []).map((f: Doc) => ({ q: f.q, a: f.aHtml ?? '' })),
          legacyUrl: s.legacyUrl ?? undefined,
          seo: { description: s.summary },
        }),
    ),
    posts: posts.map(
      (p): Post =>
        clean({
          slug: p.slug,
          title: p.title,
          date: isoDay(p.date)!,
          excerpt: p.excerpt ?? '',
          cover: img(p.cover),
          bodyHtml: p.bodyHtml ?? '',
          category: p.category ?? 'praxis',
          outdated: !!p.outdated,
          legacyUrl: p.legacyUrl ?? undefined,
        }),
    ),
    pages: pages.map((p) => clean({ slug: p.slug, title: p.title, intro: p.intro ?? undefined, bodyHtml: p.bodyHtml ?? '', updatedAt: isoDay(p.updatedAt) })),
    team: team.map(
      (m): TeamMember =>
        clean({
          slug: m.slug,
          name: m.name,
          role: m.role,
          group: m.group,
          order: m.order ?? 0,
          since: m.since ?? undefined,
          photo: img(m.photo),
          bio: m.bio ?? undefined,
          cv: (m.cv ?? []).map((c: Doc) => ({ year: c.year ?? '', text: c.text ?? '' })),
          why: m.why ?? undefined,
          memberships: strings(m.memberships),
          focus: strings(m.focus),
        }),
    ),
    bookingReasons: reasons.map((r) => clean({ ...r, prepare: strings(r.prepare), urgent: !!r.urgent, order: r.order ?? 0 }) as unknown as BookingReason),
    toothRegions: regions.map(
      (r): ToothRegion =>
        clean({
          id: r.regionId,
          label: r.label,
          where: r.where ?? '',
          hint: r.hint ?? undefined,
          causes: (r.causes ?? []).map((c: Doc) => ({
            title: c.title,
            text: c.text,
            serviceSlug: typeof c.service === 'object' && c.service ? c.service.slug : serviceSlugById.get(c.service),
          })),
        }),
    ),
    urgencyRules: rules.map((r): UrgencyRule => ({ id: r.ruleId, symptom: r.symptom, level: r.level, advice: r.advice })),
    festzuschuss: clean({
      periods: (festzuschuss.periods ?? []).map((p: Doc) => ({ ...p, validFrom: isoDay(p.validFrom) })),
      exampleRegelversorgung: festzuschuss.exampleRegelversorgung ?? 1000,
      exampleLabel: festzuschuss.exampleLabel ?? '',
      note: festzuschuss.note ?? '',
      sources: festzuschuss.sources ?? [],
    }),
    documents: docs
      .filter((d) => d.showOnServicePage !== false)
      .map((d) => clean({ title: d.title, description: d.description ?? undefined, href: abs(d.url), meta: `PDF${d.filesize ? `, ${Math.round(d.filesize / 1024)} KB` : ''}` })),
    patientServices: (patientServices.items ?? []).map((i: Doc) => ({ title: i.title, text: i.text, icon: i.icon ?? '' })),
    roomGallery: (galleries.rooms ?? []).map((m: Doc) => img(m)).filter(Boolean) as Img[],
    labGallery: (galleries.lab ?? []).map((m: Doc) => img(m)).filter(Boolean) as Img[],
  }

  if (!bundle.services.length || !bundle.site.navigation.main.length) throw new Error('CMS returned no content (not seeded yet?)')
  return bundle
}
