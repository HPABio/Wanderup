/**
 * Site-wide settings (Payload globals). Mirrors packages/content/src/types.ts.
 */
import type { Field, GlobalConfig } from 'payload'
import { revalidateGlobal } from './hooks'
import { iconOptions } from './collections'

const global = (g: GlobalConfig): GlobalConfig => ({
  ...g,
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  hooks: { afterChange: [revalidateGlobal] },
})

const time = (name: string, label: string, placeholder = 'HH:MM'): Field => ({
  name,
  type: 'text',
  label,
  admin: { width: '25%', placeholder },
  validate: (v: unknown) => !v || /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v)) || 'Bitte im Format HH:MM, z. B. 08:00.',
})
const phone = (name: string, label: string): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    { type: 'row', fields: [{ name: 'display', type: 'text', label: 'Anzeige', required: true }, { name: 'e164', type: 'text', label: 'Für Anruf-Links (+49…)', required: true }] },
  ],
})
const link: Field[] = [{ type: 'row', fields: [{ name: 'label', type: 'text', label: 'Text', required: true }, { name: 'href', type: 'text', label: 'Link', required: true }] }]
const isoDate = (name: string, label: string, required = false): Field => ({
  name,
  type: 'date',
  label,
  required,
  admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } },
})

export const Practice = global({
  slug: 'practice',
  label: 'Praxis-Stammdaten',
  admin: { group: 'Einstellungen' },
  fields: [
    { type: 'row', fields: [{ name: 'name', type: 'text', required: true, label: 'Name' }, { name: 'shortName', type: 'text', required: true, label: 'Kurzname' }] },
    { name: 'legalName', type: 'text', required: true, label: 'Name laut Impressum' },
    { name: 'specialization', type: 'text', label: 'Zusatz' },
    { name: 'tagline', type: 'text', label: 'Leitsatz' },
    { type: 'row', fields: [{ name: 'foundedYear', type: 'number', label: 'Gegründet' }, { name: 'employees', type: 'number', label: 'Mitarbeitende' }] },
    {
      name: 'address',
      type: 'group',
      label: 'Adresse',
      fields: [
        { type: 'row', fields: [{ name: 'street', type: 'text', required: true, label: 'Straße' }, { name: 'postalCode', type: 'text', required: true, label: 'PLZ' }, { name: 'city', type: 'text', required: true, label: 'Ort' }] },
        { type: 'row', fields: [{ name: 'region', type: 'text', label: 'Region' }, { name: 'country', type: 'text', label: 'Land', defaultValue: 'DE' }] },
      ],
    },
    { name: 'geo', type: 'group', label: 'Koordinaten', fields: [{ type: 'row', fields: [{ name: 'lat', type: 'number', label: 'Breite' }, { name: 'lng', type: 'number', label: 'Länge' }] }] },
    phone('phone', 'Telefon'),
    phone('fax', 'Fax'),
    { name: 'email', type: 'email', required: true, label: 'E-Mail' },
    { name: 'social', type: 'array', label: 'Soziale Netzwerke', fields: [{ name: 'network', type: 'select', options: ['facebook', 'instagram'], required: true }, { name: 'url', type: 'text', required: true }] },
    { name: 'languages', type: 'array', label: 'Fremdsprachen im Team', fields: [{ name: 'value', type: 'text', label: 'Sprache' }] },
    { name: 'certification', type: 'text', label: 'Zertifizierung' },
    { name: 'parking', type: 'textarea', label: 'Parken' },
    { name: 'accessibility', type: 'textarea', label: 'Zugang / Barrierefreiheit vor Ort' },
    {
      name: 'booking',
      type: 'group',
      label: 'Online-Terminbuchung (Dr. Flex)',
      fields: [
        { name: 'profileUrl', type: 'text', required: true, label: 'Link zum Dr.-Flex-Praxisprofil' },
        { name: 'embedScriptUrl', type: 'text', label: 'Dr.-Flex-Einbettungsskript (optional)', admin: { description: 'Nur ausfüllen, wenn Dr. Flex ein Skript für Websites ohne WordPress bereitstellt.' } },
        { name: 'mode', type: 'select', label: 'Darstellung', defaultValue: 'link', options: [{ label: 'In neuem Fenster öffnen', value: 'link' }, { label: 'Als Fenster auf der Website (Skript)', value: 'embed' }] },
        { name: 'consentNote', type: 'textarea', required: true, label: 'Datenschutzhinweis vor der Weiterleitung' },
      ],
    },
  ],
})

export const Hours = global({
  slug: 'hours',
  label: 'Sprechzeiten & Schließtage',
  admin: { group: 'Einstellungen', description: 'Änderungen erscheinen sofort auf der Website – auch im Hinweis „Jetzt geöffnet“.' },
  fields: [
    {
      name: 'weekly',
      type: 'array',
      label: 'Wochenplan',
      labels: { singular: 'Wochentag', plural: 'Wochentage' },
      minRows: 7,
      maxRows: 7,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'day', type: 'select', required: true, label: 'Tag', admin: { width: '25%' }, options: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'].map((l, i) => ({ label: l, value: String(i) })) },
            { name: 'open', type: 'checkbox', label: 'Geöffnet', admin: { width: '15%' } },
            time('from', 'von'),
            time('to', 'bis'),
          ],
        },
        { type: 'row', fields: [time('from2', 'zweiter Block von', 'optional'), time('to2', 'bis', 'optional'), { name: 'note', type: 'text', label: 'Hinweis' }] },
      ],
    },
    {
      name: 'exceptions',
      type: 'array',
      label: 'Schließtage und geänderte Zeiten',
      labels: { singular: 'Schließtag', plural: 'Schließtage' },
      admin: { description: 'Zum Beispiel Praxisurlaub, Brückentage oder Fortbildungen. Gesetzliche Feiertage in Schleswig-Holstein sind automatisch berücksichtigt.' },
      fields: [
        { type: 'row', fields: [isoDate('from', 'von', true), isoDate('to', 'bis (einschließlich)', true)] },
        { name: 'label', type: 'text', required: true, label: 'Grund', admin: { placeholder: 'Praxisurlaub' } },
        { type: 'row', fields: [{ name: 'closed', type: 'checkbox', label: 'Ganztägig geschlossen', defaultValue: true }, time('opens', 'sonst geöffnet von'), time('closes', 'bis')] },
      ],
    },
    { name: 'closedOnPublicHolidays', type: 'checkbox', label: 'An gesetzlichen Feiertagen geschlossen', defaultValue: true },
    { name: 'note', type: 'textarea', label: 'Hinweis unter den Sprechzeiten' },
  ],
})

export const Emergency = global({
  slug: 'emergency',
  label: 'Notdienst',
  admin: { group: 'Einstellungen' },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Titel' },
    { name: 'description', type: 'textarea', required: true, label: 'Beschreibung' },
    phone('phone', 'Notdienst-Rufnummer'),
    { name: 'url', type: 'text', label: 'Weitere Informationen (Link)' },
    { name: 'hint', type: 'text', label: 'Kurzhinweis, wenn die Praxis geschlossen ist' },
    { name: 'lifeThreatening', type: 'textarea', label: 'Wann 112 wählen?' },
  ],
})

export const Announcement = global({
  slug: 'announcement',
  label: 'Hinweisbanner',
  admin: { group: 'Einstellungen', description: 'Ein Hinweis ganz oben auf jeder Seite, z. B. zu Praxisurlaub.' },
  fields: [
    { name: 'enabled', type: 'checkbox', label: 'Anzeigen' },
    { name: 'tone', type: 'select', label: 'Art', defaultValue: 'info', options: [{ label: 'Information', value: 'info' }, { label: 'Wichtig', value: 'wichtig' }] },
    { name: 'text', type: 'text', label: 'Text' },
    { name: 'link', type: 'group', label: 'Link (optional)', fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', label: 'Text' }, { name: 'href', type: 'text', label: 'Link' }] }] },
    { type: 'row', fields: [isoDate('showFrom', 'Anzeigen ab'), isoDate('showUntil', 'Anzeigen bis')] },
  ],
})

export const Home = global({
  slug: 'home',
  label: 'Startseite',
  admin: { group: 'Inhalte' },
  fields: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Begrüßung', fields: [{ name: 'heroTitle', type: 'text', required: true, label: 'Überschrift' }, { name: 'heroText', type: 'textarea', required: true, label: 'Text' }, { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Bild' }, { name: 'reasonsTitle', type: 'text', label: 'Überschrift Anliegen' }] },
        { label: 'Leistungen', fields: [{ name: 'servicesTitle', type: 'text', label: 'Überschrift' }, { name: 'servicesIntro', type: 'textarea', label: 'Einleitung' }, { name: 'highlights', type: 'array', label: 'Das zeichnet uns aus', fields: [{ name: 'title', type: 'text', required: true }, { name: 'text', type: 'text', required: true }] }] },
        { label: 'Geschichte', fields: [{ name: 'storyTitle', type: 'text', label: 'Überschrift' }, { name: 'storyText', type: 'textarea', label: 'Text' }, { name: 'storyImage', type: 'upload', relationTo: 'media', label: 'Bild' }, { name: 'timeline', type: 'array', label: 'Zeitleiste', fields: [{ name: 'year', type: 'text', required: true, label: 'Jahr' }, { name: 'title', type: 'text', required: true, label: 'Titel' }, { name: 'text', type: 'textarea', required: true, label: 'Text' }] }] },
        { label: 'Team & Labor', fields: [{ name: 'teamTitle', type: 'text' }, { name: 'teamText', type: 'textarea' }, { name: 'teamImage', type: 'upload', relationTo: 'media' }, { name: 'labTitle', type: 'text' }, { name: 'labText', type: 'textarea' }, { name: 'labImage', type: 'upload', relationTo: 'media' }] },
      ],
    },
  ],
})

export const Navigation = global({
  slug: 'navigation',
  label: 'Navigation',
  admin: { group: 'Einstellungen', description: 'Hauptmenü und Fußzeile. Das Leistungen-Menü wird automatisch aus den Leistungen erzeugt.' },
  fields: [
    { name: 'main', type: 'array', label: 'Hauptmenü', fields: [...link, { name: 'children', type: 'array', label: 'Untermenü', fields: [...link, { name: 'description', type: 'text', label: 'Kurzbeschreibung' }] }] },
    { name: 'footer', type: 'array', label: 'Fußzeile', fields: [{ name: 'title', type: 'text', required: true, label: 'Spaltentitel' }, { name: 'links', type: 'array', fields: link }] },
  ],
})

export const Festzuschuss = global({
  slug: 'festzuschuss',
  label: 'Festzuschuss-Sätze',
  admin: { group: 'Interaktiv', description: 'Prozentsätze für den Festzuschuss-Check. Bei Gesetzesänderungen hier einen neuen Zeitraum ergänzen.' },
  fields: [
    {
      name: 'periods',
      type: 'array',
      label: 'Zeiträume',
      fields: [
        { type: 'row', fields: [isoDate('validFrom', 'gilt für Bewilligungen ab', true), { name: 'label', type: 'text', required: true, label: 'Bezeichnung' }] },
        { type: 'row', fields: [{ name: 'base', type: 'number', required: true, label: 'Ohne Bonus %' }, { name: 'bonus5', type: 'number', required: true, label: '5 Jahre %' }, { name: 'bonus10', type: 'number', required: true, label: '10 Jahre %' }, { name: 'hardship', type: 'number', required: true, label: 'Härtefall %' }] },
      ],
    },
    { type: 'row', fields: [{ name: 'exampleRegelversorgung', type: 'number', label: 'Rechenbeispiel: Regelversorgung in €' }, { name: 'exampleLabel', type: 'text', label: 'Beschriftung' }] },
    { name: 'note', type: 'textarea', label: 'Hinweis' },
    { name: 'sources', type: 'array', label: 'Quellen', fields: link },
  ],
})

export const PatientServices = global({
  slug: 'patient-services',
  label: 'Patientenservice',
  admin: { group: 'Inhalte' },
  fields: [{ name: 'items', type: 'array', label: 'Angebote', fields: [{ name: 'title', type: 'text', required: true }, { name: 'text', type: 'textarea', required: true }, { name: 'icon', type: 'select', options: iconOptions }] }],
})

export const Galleries = global({
  slug: 'galleries',
  label: 'Bildergalerien',
  admin: { group: 'Inhalte' },
  fields: [
    { name: 'rooms', type: 'upload', relationTo: 'media', hasMany: true, label: 'Praxisräume' },
    { name: 'lab', type: 'upload', relationTo: 'media', hasMany: true, label: 'Labor' },
  ],
})

export const allGlobals = [Practice, Hours, Emergency, Announcement, Home, Navigation, Festzuschuss, PatientServices, Galleries]
