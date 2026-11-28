/**
 * Content collections. Field names mirror packages/content/src/types.ts so the website's adapter
 * (apps/web/src/lib/cms.ts) can map them 1:1. Labels and help texts are German for the practice team.
 */
import type { Access, CollectionConfig, Field } from 'payload'
import { lexicalHTMLField } from '@payloadcms/richtext-lexical'
import { revalidateAfterChange, revalidateAfterDelete } from './hooks'

const anyone: Access = () => true
const loggedIn: Access = ({ req }) => Boolean(req.user)

const content = (c: CollectionConfig): CollectionConfig => ({
  ...c,
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn, ...c.access },
  hooks: {
    ...c.hooks,
    afterChange: [...(c.hooks?.afterChange ?? []), revalidateAfterChange],
    afterDelete: [...(c.hooks?.afterDelete ?? []), revalidateAfterDelete],
  },
})

const slugField: Field = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  label: 'Adresse (Slug)',
  admin: { position: 'sidebar', description: 'Teil der Web-Adresse, nur Kleinbuchstaben und Bindestriche, z. B. „wurzelbehandlung“.' },
  validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]+$/.test(v)) || 'Nur Kleinbuchstaben, Ziffern und Bindestriche.',
}
const orderField: Field = { name: 'order', type: 'number', label: 'Reihenfolge', defaultValue: 1, admin: { position: 'sidebar' } }
const richText = (name: string, label: string): Field[] => [
  { name, type: 'richText', label },
  lexicalHTMLField({ htmlFieldName: `${name}Html`, lexicalFieldName: name }),
]

export const bookingReasonOptions = [
  { label: 'Schmerzen oder Beschwerden', value: 'schmerzen' },
  { label: 'Kontrolle', value: 'kontrolle' },
  { label: 'Professionelle Zahnreinigung', value: 'pzr' },
  { label: 'Kinderprophylaxe', value: 'kinder' },
  { label: 'Neu bei uns', value: 'neu' },
  { label: 'Zweitmeinung', value: 'zweitmeinung' },
]
export const iconOptions = [
  'Zap', 'ClipboardCheck', 'Sparkle', 'Smile', 'UserRoundPlus', 'MessagesSquare',
  'CalendarCheck', 'Languages', 'BellRing', 'PhoneCall', 'Calculator', 'FileCheck2',
].map((v) => ({ label: v, value: v }))

export const Services = content({
  slug: 'services',
  labels: { singular: 'Leistung', plural: 'Leistungen' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'order'], group: 'Inhalte' },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Titel' },
    { name: 'menuTitle', type: 'text', label: 'Kurztitel für Menüs' },
    slugField,
    {
      name: 'category',
      type: 'select',
      required: true,
      label: 'Bereich',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Vorsorge & Kinder', value: 'vorsorge' },
        { label: 'Zähne erhalten', value: 'erhalt' },
        { label: 'Zahnersatz & Ästhetik', value: 'ersatz' },
        { label: 'Diagnostik & Funktion', value: 'diagnostik' },
      ],
    },
    orderField,
    { name: 'summary', type: 'textarea', required: true, label: 'Kurzbeschreibung', maxLength: 200, admin: { description: 'Für Übersichten und Suchmaschinen, höchstens 160 Zeichen empfohlen.' } },
    { name: 'intro', type: 'textarea', label: 'Einleitung' },
    ...richText('body', 'Text'),
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Bild' },
    { name: 'bookingReason', type: 'select', options: bookingReasonOptions, label: 'Passender Termin-Grund', admin: { position: 'sidebar' } },
    { name: 'related', type: 'relationship', relationTo: 'services', hasMany: true, label: 'Verwandte Leistungen' },
    { name: 'facts', type: 'array', label: 'Auf einen Blick', fields: [{ name: 'label', type: 'text', required: true, label: 'Bezeichnung' }, { name: 'value', type: 'text', required: true, label: 'Wert' }] },
    { name: 'faq', type: 'array', label: 'Häufige Fragen', fields: [{ name: 'q', type: 'text', required: true, label: 'Frage' }, ...richText('a', 'Antwort')] },
    { name: 'legacyUrl', type: 'text', label: 'Alte Adresse (WordPress)', admin: { position: 'sidebar', readOnly: true } },
  ],
})

export const Team = content({
  slug: 'team',
  labels: { singular: 'Person', plural: 'Team' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'role', 'group'], group: 'Inhalte' },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Name' },
    slugField,
    { name: 'role', type: 'text', required: true, label: 'Funktion' },
    {
      name: 'group',
      type: 'select',
      required: true,
      label: 'Bereich',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Zahnärzte', value: 'zahnaerzte' },
        { label: 'Empfang & Verwaltung', value: 'empfang' },
        { label: 'Prophylaxe', value: 'prophylaxe' },
        { label: 'Zahnmedizinische Fachangestellte', value: 'assistenz' },
        { label: 'Zahntechnik', value: 'labor' },
      ],
    },
    orderField,
    { name: 'since', type: 'number', label: 'In der Praxis seit (Jahr)' },
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Foto' },
    { name: 'bio', type: 'textarea', label: 'Kurzvorstellung' },
    { name: 'cv', type: 'array', label: 'Werdegang (Zahnärzte)', fields: [{ name: 'year', type: 'text', label: 'Jahr' }, { name: 'text', type: 'text', label: 'Station' }] },
    { name: 'why', type: 'textarea', label: '„Warum bin ich Zahnarzt?“' },
    { name: 'memberships', type: 'array', label: 'Mitgliedschaften', fields: [{ name: 'value', type: 'text', label: 'Gesellschaft' }] },
    { name: 'focus', type: 'array', label: 'Schwerpunkte', fields: [{ name: 'value', type: 'text', label: 'Schwerpunkt' }] },
  ],
})

export const Posts = content({
  slug: 'posts',
  labels: { singular: 'Beitrag', plural: 'Aktuelles' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'date', 'category', 'outdated'], group: 'Inhalte' },
  defaultSort: '-date',
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Titel' },
    slugField,
    { name: 'date', type: 'date', required: true, label: 'Datum', admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } } },
    { name: 'category', type: 'select', label: 'Art', defaultValue: 'praxis', admin: { position: 'sidebar' }, options: [{ label: 'Aus der Praxis', value: 'praxis' }, { label: 'Ratgeber', value: 'ratgeber' }] },
    { name: 'outdated', type: 'checkbox', label: 'Veraltet (ins Archiv)', admin: { position: 'sidebar' } },
    { name: 'excerpt', type: 'textarea', required: true, label: 'Anreißer', maxLength: 240 },
    { name: 'cover', type: 'upload', relationTo: 'media', label: 'Titelbild' },
    ...richText('body', 'Text'),
    { name: 'legacyUrl', type: 'text', label: 'Alte Adresse (WordPress)', admin: { position: 'sidebar', readOnly: true } },
  ],
})

export const Pages = content({
  slug: 'pages',
  labels: { singular: 'Seite', plural: 'Seiten' },
  admin: { useAsTitle: 'title', group: 'Inhalte', description: 'Impressum, Datenschutz, Barrierefreiheit und weitere einfache Seiten.' },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Titel' },
    slugField,
    { name: 'intro', type: 'textarea', label: 'Einleitung' },
    ...richText('body', 'Text'),
  ],
})

export const BookingReasons = content({
  slug: 'booking-reasons',
  labels: { singular: 'Termin-Grund', plural: 'Termin-Assistent' },
  admin: { useAsTitle: 'label', defaultColumns: ['label', 'drFlexType', 'order'], group: 'Interaktiv' },
  defaultSort: 'order',
  fields: [
    { name: 'label', type: 'text', required: true, label: 'Bezeichnung' },
    { name: 'slug', type: 'select', required: true, unique: true, options: bookingReasonOptions, label: 'Kennung', admin: { position: 'sidebar' } },
    orderField,
    { name: 'description', type: 'text', required: true, label: 'Beschreibung' },
    { name: 'icon', type: 'select', options: iconOptions, label: 'Symbol', admin: { position: 'sidebar' } },
    { name: 'drFlexType', type: 'text', required: true, label: 'Terminart in Dr. Flex (genauer Name)' },
    { name: 'audience', type: 'select', label: 'Für wen?', defaultValue: 'alle', options: [{ label: 'Alle', value: 'alle' }, { label: 'Bestandspatienten', value: 'bestand' }, { label: 'Neue Patienten', value: 'neu' }, { label: 'Kinder', value: 'kinder' }] },
    { name: 'urgent', type: 'checkbox', label: 'Dringlich (Notfall-Hinweis zeigen)' },
    { name: 'note', type: 'textarea', label: 'Hinweis' },
    { name: 'prepare', type: 'array', label: 'Bitte mitbringen', fields: [{ name: 'value', type: 'text', label: 'Punkt' }] },
  ],
})

export const ToothRegions = content({
  slug: 'tooth-regions',
  labels: { singular: 'Zahnschema-Bereich', plural: 'Zahnschema' },
  admin: { useAsTitle: 'label', group: 'Interaktiv', description: 'Texte für „Wo tut’s weh?“. Bitte vorsichtig formulieren – keine Diagnosen.' },
  fields: [
    { name: 'label', type: 'text', required: true, label: 'Bezeichnung' },
    {
      name: 'regionId',
      type: 'select',
      required: true,
      unique: true,
      label: 'Bereich',
      options: ['oben-vorne', 'oben-seitlich', 'oben-hinten', 'unten-vorne', 'unten-seitlich', 'unten-hinten', 'zahnfleisch', 'kiefergelenk'].map((v) => ({ label: v, value: v })),
    },
    { name: 'where', type: 'text', label: 'Lage in Alltagssprache' },
    {
      name: 'causes',
      type: 'array',
      label: 'Häufige Ursachen',
      fields: [
        { name: 'title', type: 'text', required: true, label: 'Titel' },
        { name: 'text', type: 'textarea', required: true, label: 'Erklärung' },
        { name: 'service', type: 'relationship', relationTo: 'services', label: 'Passende Leistung' },
      ],
    },
    { name: 'hint', type: 'textarea', label: 'Zusätzlicher Hinweis' },
  ],
})

export const UrgencyRules = content({
  slug: 'urgency-rules',
  labels: { singular: 'Dringlichkeits-Regel', plural: 'Dringlichkeit' },
  admin: { useAsTitle: 'symptom', group: 'Interaktiv' },
  fields: [
    { name: 'symptom', type: 'text', required: true, label: 'Beschwerde' },
    { name: 'ruleId', type: 'text', required: true, unique: true, label: 'Kennung' },
    { name: 'level', type: 'select', required: true, label: 'Dringlichkeit', options: [{ label: 'Sofort Hilfe holen', value: 'notfall' }, { label: 'Heute anrufen', value: 'heute' }, { label: 'In den nächsten Tagen', value: 'bald' }, { label: 'Beim nächsten Termin', value: 'termin' }] },
    { name: 'advice', type: 'textarea', required: true, label: 'Empfehlung' },
    orderField,
  ],
})

export const Documents = content({
  slug: 'documents',
  labels: { singular: 'Dokument', plural: 'Dokumente' },
  admin: { useAsTitle: 'title', group: 'Medien' },
  upload: { mimeTypes: ['application/pdf'] },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Titel' },
    { name: 'description', type: 'textarea', label: 'Beschreibung' },
    { name: 'showOnServicePage', type: 'checkbox', label: 'Unter „Patientenservice“ anbieten', defaultValue: true },
  ],
})

export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: 'Nachricht', plural: 'Nachrichten' },
  admin: { useAsTitle: 'subject', defaultColumns: ['name', 'subject', 'createdAt', 'done'], group: 'Postfach' },
  // the public contact form may create messages, only staff can read them
  access: { create: anyone, read: loggedIn, update: loggedIn, delete: loggedIn },
  timestamps: true,
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', maxLength: 60 },
    { name: 'subject', type: 'text', maxLength: 120 },
    { name: 'message', type: 'textarea', required: true, maxLength: 5000 },
    { name: 'consent', type: 'checkbox', required: true },
    { name: 'done', type: 'checkbox', label: 'Erledigt', admin: { position: 'sidebar' } },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && !req.user && !data.consent) throw new Error('Einwilligung fehlt.')
        return data
      },
    ],
  },
}

export const contentCollections = [Services, Team, Posts, Pages, BookingReasons, ToothRegions, UrgencyRules, Documents, Messages]
