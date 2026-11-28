/**
 * 301 redirects from every URL of the old WordPress site (see content/crawl/site.json → seo[])
 * to the new routes, so bookmarks and search rankings survive the relaunch.
 * Paths that are identical on the new site (/team/, /kontakt/, /praxis/, /service/, /leistungen/,
 * /impressum/, /datenschutz/) need no entry.
 */
const services: Record<string, string> = {
  wurzelbehandlung: 'wurzelbehandlung',
  parodontitis: 'parodontitis',
  kiefergelenkproblem: 'kiefergelenk',
  prophylaxe: 'prophylaxe',
  bleaching: 'bleaching',
  fuellungen: 'fuellungen',
  cerec: 'cerec',
  'digitales-roentgen': 'digitales-roentgen',
  'gutowski-prothesen': 'gutowski-prothesen',
  zahnersatz: 'zahnersatz',
  zahnimplantat: 'zahnimplantat',
  kinderzahnheilkunde: 'kinderzahnheilkunde',
  keimreduktion: 'keimreduktion',
  mikroskop: 'mikroskop',
}

const posts = [
  'termine-online-buchen',
  'neuer-sterilisationsraum',
  'karies-bei-kindern',
  'aktuelle-zahnmedizinische-trends',
  'praxiszeiten-juni-2023',
  'gesunde-mundflora',
  'nachhaltiges-zaehneputzen',
  'restauration-ohne-amalgam',
  'unsere-praxiszeiten',
  'schnarchen',
  'aesthetischer-zahnersatz',
  'kinderzahnheilkunde-im-fokus',
]

export const legacyRedirects: Record<string, string> = {
  '/zahnaerzte': '/team#zahnaerzte',
  '/praxisraeume': '/praxis#raeume',
  '/unsere-zahntechnik': '/labor',
  '/50-jahre-praxis': '/praxis#geschichte',
  '/termine-online': '/termin',
  '/online-termine': '/termin',
  '/news': '/aktuelles',
  '/e-mail-kontakt': '/kontakt#nachricht',
  '/cookie-richtlinie-eu': '/datenschutz',
  ...Object.fromEntries(Object.entries(services).map(([from, to]) => [`/${from}`, `/leistungen/${to}`])),
  ...Object.fromEntries(posts.map((slug) => [`/${slug}`, `/aktuelles/${slug}`])),
}
