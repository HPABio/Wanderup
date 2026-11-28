/**
 * Tell the website that content changed, so its in-memory cache is cleared immediately.
 * Fire-and-forget: saving in the admin never waits for (or fails because of) the website.
 */
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

function ping(reason: string) {
  const url = process.env.WEB_URL
  if (!url) return
  fetch(`${url.replace(/\/$/, '')}/api/revalidate`, {
    method: 'POST',
    headers: { 'x-revalidate-secret': process.env.REVALIDATE_SECRET ?? '', 'content-type': 'application/json' },
    body: JSON.stringify({ reason }),
    signal: AbortSignal.timeout(3000),
  }).catch(() => {
    /* website offline – it refreshes on its own after CONTENT_TTL */
  })
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, collection }) => {
  ping(`${collection.slug}:${doc?.id ?? ''}`)
  return doc
}
export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, collection }) => {
  ping(`${collection.slug}:${doc?.id ?? ''} deleted`)
  return doc
}
export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, global }) => {
  ping(`global:${global.slug}`)
  return doc
}
