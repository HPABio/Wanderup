/**
 * Contact form endpoint. Validates input, drops bot submissions (honeypot), and stores the message
 * in the CMS collection "messages" (visible to logged-in staff only). Without CMS_URL (local preview)
 * the message is only acknowledged and logged without its content.
 */
import type { APIRoute } from 'astro'

export const prerender = false

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const clip = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max)

export const POST: APIRoute = async ({ request }) => {
  let input: Record<string, unknown>
  try {
    input = request.headers.get('content-type')?.includes('application/json')
      ? await request.json()
      : Object.fromEntries((await request.formData()).entries())
  } catch {
    return json({ ok: false, error: 'invalid-body' }, 400)
  }

  // honeypot filled → pretend success, store nothing
  if (clip(input.website, 200)) return json({ ok: true })

  const message = {
    name: clip(input.name, 120),
    email: clip(input.email, 200),
    phone: clip(input.phone, 60),
    subject: clip(input.subject, 120),
    message: clip(input.message, 5000),
    consent: Boolean(input.consent),
  }
  if (!message.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.email) || message.message.length < 5 || !message.consent) {
    return json({ ok: false, error: 'validation' }, 422)
  }

  const cms = process.env.CMS_URL
  if (!cms) {
    console.info(`[contact] message received (no CMS configured): subject="${message.subject}"`)
    return json({ ok: true, stored: false })
  }
  try {
    const res = await fetch(`${cms.replace(/\/$/, '')}/api/messages`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) throw new Error(`CMS responded ${res.status}`)
    return json({ ok: true, stored: true })
  } catch (err) {
    console.error('[contact] could not store message:', err instanceof Error ? err.message : err)
    return json({ ok: false, error: 'storage' }, 502)
  }
}
