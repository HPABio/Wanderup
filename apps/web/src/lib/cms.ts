/**
 * Payload CMS adapter – implemented once the CMS collections exist (see apps/cms).
 * Until then content.ts falls back to the bundled seed.
 */
import type { ContentBundle } from '@wanderup/content/types'

export async function fetchFromCms(_baseUrl: string): Promise<ContentBundle> {
  throw new Error('CMS adapter not implemented yet')
}
