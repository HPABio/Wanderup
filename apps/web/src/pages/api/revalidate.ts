/**
 * Called by the CMS after every change (apps/cms/src/hooks.ts) to clear the content cache,
 * so edits appear on the website immediately.
 */
import type { APIRoute } from 'astro'
import { clearContentCache } from '@/lib/content'

export const prerender = false

export const POST: APIRoute = async ({ request }) => {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret || request.headers.get('x-revalidate-secret') !== secret) {
    return new Response(JSON.stringify({ ok: false }), { status: 401, headers: { 'content-type': 'application/json' } })
  }
  clearContentCache()
  return new Response(JSON.stringify({ ok: true, clearedAt: new Date().toISOString() }), {
    headers: { 'content-type': 'application/json' },
  })
}
