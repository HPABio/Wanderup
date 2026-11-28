import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { de } from '@payloadcms/translations/languages/de'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { contentCollections } from './collections'
import { allGlobals } from './globals'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const webUrl = process.env.WEB_URL ?? 'http://localhost:4321'
const serverURL = process.env.PAYLOAD_PUBLIC_SERVER_URL ?? 'http://localhost:3001'

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' – Praxis-CMS Wanderup' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  i18n: { supportedLanguages: { de, en }, fallbackLanguage: 'de' },
  collections: [Users, Media, ...contentCollections],
  globals: allGlobals,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  cors: [webUrl, serverURL],
  csrf: [webUrl, serverURL],
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({ client: { url: process.env.DATABASE_URL || 'file:./wanderup.db' } }),
  sharp,
  plugins: [],
})
