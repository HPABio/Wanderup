import type { ContentBundle } from '@wanderup/content/types'
import { toSchemaOrg } from '@wanderup/content/hours'

/** schema.org Dentist with opening hours, address, phone and the dentists as members */
export function dentistJsonLd(content: ContentBundle, siteUrl: string) {
  const { practice, hours } = content.site
  const dentists = content.team.filter((m) => m.group === 'zahnaerzte')
  return {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    '@id': `${siteUrl}#praxis`,
    name: practice.name,
    url: siteUrl,
    telephone: practice.phone.e164,
    faxNumber: practice.fax?.e164,
    email: practice.email,
    foundingDate: String(practice.foundedYear),
    medicalSpecialty: 'Dentistry',
    availableLanguage: ['de', 'da', 'sv', 'no', 'en'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: practice.address.street,
      postalCode: practice.address.postalCode,
      addressLocality: practice.address.city,
      addressRegion: 'Schleswig-Holstein',
      addressCountry: 'DE',
    },
    geo: { '@type': 'GeoCoordinates', latitude: practice.geo.lat, longitude: practice.geo.lng },
    openingHoursSpecification: toSchemaOrg(hours),
    sameAs: practice.social.map((s) => s.url),
    member: dentists.map((d) => ({ '@type': 'Person', name: d.name, jobTitle: 'Zahnarzt' })),
    potentialAction: {
      '@type': 'ReserveAction',
      target: practice.booking.profileUrl,
      name: 'Termin online buchen',
    },
  }
}
