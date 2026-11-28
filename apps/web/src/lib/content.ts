/**
 * Data access for all pages.
 *
 * - With CMS_URL set (e.g. http://localhost:3001), content comes from Payload's REST API,
 *   normalized by ./cms.ts and cached in memory for CONTENT_TTL seconds (default 60).
 *   Payload calls POST /api/revalidate after every change, which clears the cache.
 * - Without CMS_URL, or if the CMS is unreachable, the bundled seed
 *   (packages/content/generated/site-data.json) is used, so the site always renders.
 */
import bundled from '@wanderup/content/data'
import type { ContentBundle, Service, TeamMember, Post } from '@wanderup/content/types'
import { serviceCategories, teamGroups } from '@wanderup/content/types'
import { fetchFromCms } from './cms'

const fallback = bundled as unknown as ContentBundle

let cached: { at: number; data: ContentBundle; source: 'cms' | 'seed' } | null = null
let inflight: Promise<ContentBundle> | null = null

const ttl = () => Number(process.env.CONTENT_TTL ?? 60) * 1000

export async function getContent(): Promise<ContentBundle> {
  const cmsUrl = process.env.CMS_URL
  if (!cmsUrl) return fallback
  if (cached && Date.now() - cached.at < ttl()) return cached.data
  if (inflight) return inflight
  inflight = fetchFromCms(cmsUrl)
    .then((data) => {
      cached = { at: Date.now(), data, source: 'cms' }
      return data
    })
    .catch((err) => {
      console.warn(`[content] CMS not reachable (${cmsUrl}), using bundled content:`, err instanceof Error ? err.message : err)
      // keep serving the last good CMS data if we have it
      if (cached) return cached.data
      return fallback
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

export function clearContentCache() {
  cached = null
}

export function contentSource() {
  return process.env.CMS_URL ? (cached?.source ?? 'cms (pending)') : 'seed'
}

// ---------------------------------------------------------------------------
// selectors
// ---------------------------------------------------------------------------
export function servicesByCategory(services: Service[]) {
  return (Object.keys(serviceCategories) as (keyof typeof serviceCategories)[])
    .sort((a, b) => serviceCategories[a].order - serviceCategories[b].order)
    .map((key) => ({
      key,
      ...serviceCategories[key],
      services: services.filter((s) => s.category === key).sort((a, b) => a.order - b.order),
    }))
    .filter((g) => g.services.length)
}

export function teamByGroup(team: TeamMember[]) {
  return (Object.keys(teamGroups) as (keyof typeof teamGroups)[])
    .sort((a, b) => teamGroups[a].order - teamGroups[b].order)
    .map((key) => ({
      key,
      ...teamGroups[key],
      members: team.filter((m) => m.group === key).sort((a, b) => a.order - b.order),
    }))
    .filter((g) => g.members.length)
}

export function currentPosts(posts: Post[]) {
  return posts.filter((p) => !p.outdated).sort((a, b) => b.date.localeCompare(a.date))
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T12:00:00Z`),
  )
