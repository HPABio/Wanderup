/** Sitemap generated from the live content (CMS or bundled), including all services, posts and pages. */
import type { APIRoute } from 'astro'
import { getContent } from '@/lib/content'

export const prerender = false

const staticPaths = [
  '/', '/termin', '/leistungen', '/team', '/praxis', '/labor', '/service', '/kontakt', '/notdienst', '/aktuelles',
  '/ratgeber', '/ratgeber/zahnschema', '/ratgeber/festzuschuss', '/ratgeber/zahnersatz', '/ratgeber/angst-check', '/ratgeber/putzuhr',
]

export const GET: APIRoute = async ({ site }) => {
  const content = await getContent()
  const base = (site?.toString() ?? 'https://www.zahnarzt-wanderup.de/').replace(/\/$/, '')
  const urls: { loc: string; lastmod?: string }[] = [
    ...staticPaths.map((p) => ({ loc: p })),
    ...content.services.map((s) => ({ loc: `/leistungen/${s.slug}` })),
    ...content.posts.map((p) => ({ loc: `/aktuelles/${p.slug}`, lastmod: p.date })),
    ...content.pages.map((p) => ({ loc: `/${p.slug}`, lastmod: p.updatedAt })),
  ]
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } })
}
