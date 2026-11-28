// @ts-check
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import node from '@astrojs/node'
import tailwindcss from '@tailwindcss/vite'
import { legacyRedirects } from '../../packages/content/src/redirects.ts'

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL ?? 'https://www.zahnarzt-wanderup.de',
  // Server rendering so changes made in the CMS are live immediately (with a short cache, see src/lib/cms.ts).
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'ignore',
  // sitemap.xml and robots.txt are generated from the content (src/pages/sitemap.xml.ts)
  integrations: [react()],
  redirects: Object.fromEntries(
    Object.entries(legacyRedirects).map(([from, to]) => [from, { status: 301, destination: to }]),
  ),
  server: { host: true },
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    ssr: {
      // workspace package shipped as TypeScript source
      noExternal: ['@wanderup/content'],
    },
  },
})
