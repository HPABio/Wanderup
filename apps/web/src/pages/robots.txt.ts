import type { APIRoute } from 'astro'

export const prerender = false

export const GET: APIRoute = ({ site }) => {
  const base = (site?.toString() ?? 'https://www.zahnarzt-wanderup.de/').replace(/\/$/, '')
  return new Response(`User-agent: *\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
