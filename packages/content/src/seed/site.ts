/**
 * Seed data for the site-wide settings, sourced from the crawl (content/crawl/site.json and pages/*.md).
 * Image `src` values are filenames in content/crawl/media; the loader resolves them.
 */
import type {
  Announcement,
  Document,
  EmergencyService,
  FestzuschussSettings,
  HomeContent,
  Navigation,
  OpeningHours,
  PatientService,
  Practice,
} from '../types'

export const practice: Practice = {
  name: 'Zahnarztpraxis Dr. Peter Hansen & Partner',
  shortName: 'Dr. Hansen & Partner',
  legalName: 'Praxis für Zahnheilkunde Dr. Peter Hansen & Partner',
  specialization: 'Spezialist für Endodontologie',
  tagline: 'Zahnheilkunde in Wanderup – seit 1973 in Familienhand',
  foundedYear: 1973,
  employees: 16,
  address: {
    street: 'Süderweg 3',
    postalCode: '24997',
    city: 'Wanderup',
    region: 'Kreis Schleswig-Flensburg',
    country: 'DE',
  },
  geo: { lat: 54.6869438, lng: 9.3275684 },
  phone: { display: '04606 95200', e164: '+49460695200' },
  fax: { display: '04606 952020', e164: '+494606952020' },
  email: 'info@zahnarzt-wanderup.de',
  social: [
    { network: 'facebook', url: 'https://www.facebook.com/Zahnarzt-Wanderup-Dr-Hansen-Partner-330628881058649' },
    { network: 'instagram', url: 'https://www.instagram.com/zahnarztwanderup/' },
  ],
  languages: ['Dänisch', 'Schwedisch', 'Norwegisch', 'Englisch'],
  certification: 'Qualitätsmanagement zertifiziert nach DIN EN ISO 9001:2015',
  parking: 'Ausreichend kostenfreie Parkplätze direkt vor der Praxis.',
  accessibility: 'Die Praxis liegt ebenerdig in einem Bungalow. Bitte sprechen Sie uns an, wenn Sie Unterstützung brauchen.',
  booking: {
    provider: 'drflex',
    profileUrl: 'https://dr-flex.de/Zahnheilkunde/Wanderup/24997/S%C3%BCderweg/Dr._Peter_Hansen_Partner',
    embedScriptUrl: '',
    mode: 'link',
    consentNote:
      'Für die Online-Terminbuchung nutzen wir Dr. Flex (Dr. Flex GmbH, Deutschland). Erst wenn Sie auf „Weiter zu Dr. Flex“ klicken, werden Daten an Dr. Flex übertragen. Sie buchen ohne Registrierung und bestätigen per SMS-Code.',
  },
}

export const hours: OpeningHours = {
  weekly: [
    { day: 1, open: true, from: '08:00', to: '20:00' },
    { day: 2, open: true, from: '08:00', to: '20:00' },
    { day: 3, open: true, from: '08:00', to: '20:00' },
    { day: 4, open: true, from: '08:00', to: '20:00' },
    { day: 5, open: true, from: '08:00', to: '15:00' },
    { day: 6, open: false },
    { day: 0, open: false },
  ],
  exceptions: [],
  closedOnPublicHolidays: true,
  note: 'Termine nach Vereinbarung. Bei Schmerzen melden Sie sich bitte möglichst früh am Tag – wir finden eine Lösung.',
}

export const emergency: EmergencyService = {
  title: 'Zahnärztlicher Notdienst Schleswig-Holstein',
  description:
    'Außerhalb unserer Sprechzeiten – an Wochenenden und Feiertagen – erreichen Sie den zahnärztlichen Notdienst unter einer landesweit einheitlichen Rufnummer. Nach Eingabe Ihrer Postleitzahl nennt Ihnen die Ansage die diensthabende Praxis in Ihrer Nähe.',
  phone: { display: '0431 260926 969', e164: '+49431260926969' },
  url: 'https://www.zahnaerzte-sh.de/einheitliche-notdienstrufnummer/',
  hint: 'Wir sind gerade nicht erreichbar. Der zahnärztliche Notdienst hilft Ihnen weiter.',
  lifeThreatening:
    'Bei Atemnot, starker Schwellung im Gesicht oder Hals, hohem Fieber oder einer Blutung, die nicht stoppt, wählen Sie bitte sofort 112.',
}

export const announcement: Announcement = {
  enabled: false,
  tone: 'info',
  text: 'Zwischen den Feiertagen gelten geänderte Sprechzeiten.',
  link: { label: 'Mehr erfahren', href: '/aktuelles' },
}

export const home: HomeContent = {
  heroTitle: 'Ihre Zahnarztpraxis in Wanderup – seit 1973 in Familienhand.',
  heroText:
    'Drei Zahnärzte, ein eingespieltes Team und ein eigenes Dentallabor unter einem Dach. Für Familien aus Wanderup, dem Kreis Schleswig-Flensburg und darüber hinaus.',
  heroImage: {
    src: '2026_01_Zahnarzt_Wanderup-67.jpg',
    alt: 'Dr. Peter Hansen, Tyark Bühring und Jesper Grünberg sitzen lachend nebeneinander auf einem braunen Ledersofa, dahinter ein Foto vom Nordseestrand.',
    focalX: 52,
    focalY: 30,
  },
  reasonsTitle: 'Was führt Sie zu uns?',
  servicesTitle: 'Was wir für Sie tun',
  servicesIntro:
    'Von der Vorsorge bis zum Zahnersatz aus dem eigenen Labor. Bevor wir beginnen, erklären wir Ihnen jeden Schritt und die Kosten.',
  storyTitle: 'Vier Generationen Zahnmedizin',
  storyText:
    'Es ist schon etwas Besonderes, wenn eine Zahnarztpraxis seit über 50 Jahren an einem Ort in Familienhand ist. Die Geschichte der Hansens führt von Greifswald über Nordschleswig und Lappland bis an den Süderweg – und mit Jesper Grünberg ist inzwischen die vierte Generation in der Praxis.',
  timeline: [
    {
      year: '1921',
      title: 'Die erste Generation',
      text: 'Dr. Niels Hansen, der Großvater von Dr. Peter Hansen, promoviert in Greifswald und praktiziert später in Toftlund in Nordschleswig.',
    },
    {
      year: '1943',
      title: 'Im selben Hörsaal',
      text: 'Dr. Hans A. Hansen reicht seine Dissertation in Greifswald ein – im selben großen Hörsaal wie sein Vater 22 Jahre zuvor.',
    },
    {
      year: '1956',
      title: 'Zahnarzt in Lappland',
      text: 'Die Familie wandert nach Pajala an der finnischen Grenze aus. Knapp 20 Jahre bleibt sie in Schweden; Peter Hansen wird dort geboren.',
    },
    {
      year: '1973',
      title: 'Praxisgründung in Wanderup',
      text: 'Am 1. Juli 1973 eröffnet Dr. Hans A. Hansen die Praxis im eigens errichteten Gebäude am Süderweg.',
    },
    {
      year: '1993',
      title: 'Die nächste Generation übernimmt',
      text: 'Nach Studium in Göteborg und Assistenzzeit in Gällivare übernimmt Dr. Peter Hansen am 1. Juli 1993 die väterliche Praxis.',
    },
    {
      year: '2001',
      title: 'Drei Hansens, ein Hörsaal',
      text: 'Dr. Peter Hansen promoviert in Parodontologie – wie Vater und Großvater in Greifswald.',
    },
    {
      year: '2008',
      title: 'Gemeinschaftspraxis',
      text: 'Tyark Bühring wird Partner. Seitdem führen er und Dr. Peter Hansen die Praxis gemeinsam.',
    },
    {
      year: '2025',
      title: 'Die vierte Generation',
      text: 'Jesper Grünberg, Neffe von Dr. Peter Hansen, studierte in Kopenhagen und ist seit Oktober 2025 Partner der Praxis.',
    },
  ],
  storyImage: {
    src: '2026_01_Zahnarzt_Wanderup-60.jpg',
    alt: 'Die drei Zahnärzte Dr. Peter Hansen, Tyark Bühring und Jesper Grünberg stehen in dunkelblauer Praxiskleidung nebeneinander im Flur der Praxis.',
  },
  teamTitle: 'Ein Team, das sich kennt',
  teamText:
    'Viele aus unserem Team sind seit über 20 Jahren dabei. Manche Familien betreuen wir schon in der dritten Generation – das war beim Senior Hansen so und wird heute fortgeführt.',
  teamImage: {
    src: '2026_03_Zahnarzt-Wanderup_Gruppenbild.jpg',
    alt: 'Gruppenfoto des gesamten Praxisteams: sechzehn Personen in dunkelblauer Praxiskleidung und dunklen Blazern stehen lächelnd in zwei Reihen.',
    focalX: 50,
    focalY: 40,
  },
  labTitle: 'Zahntechnik im eigenen Haus',
  labText:
    'Kronen, Brücken, Veneers und Prothesen fertigen unsere Zahntechniker direkt in der Praxis. Die Zahnfarbe bestimmen wir gemeinsam mit Ihnen am Behandlungsstuhl, Reparaturen erledigen wir in der Regel noch am selben Tag.',
  labImage: {
    src: '2026_01_250522_Zahnarzt_Wanderup_Labor-30.jpg',
    alt: 'Zahntechniker Michael Arp arbeitet mit Lupenbrille am Labormikroskop, Zahntechnikerin Imke Hansen schaut ihm lächelnd über die Schulter.',
  },
  highlights: [
    {
      title: 'Eigenes Dentallabor',
      text: 'Kurze Wege zwischen Behandlungsstuhl und Labor – Reparaturen meist am selben Tag.',
    },
    {
      title: 'Wurzelbehandlung unter dem Mikroskop',
      text: 'Dr. Peter Hansen ist seit 2006 Spezialist für Endodontie.',
    },
    {
      title: 'Wir verstehen Sie auch auf Dänisch',
      text: 'Und auf Schwedisch, Norwegisch und Englisch.',
    },
    {
      title: 'Zertifizierte Qualität',
      text: 'Unser Qualitätsmanagement ist nach DIN EN ISO 9001:2015 zertifiziert.',
    },
  ],
}

export const navigation: Navigation = {
  main: [
    {
      label: 'Praxis',
      href: '/praxis',
      children: [
        { label: 'Über uns & Geschichte', href: '/praxis', description: '50 Jahre Praxis, Räume und Ausstattung' },
        { label: 'Zahnärzte & Team', href: '/team', description: 'Die Menschen, die Sie bei uns treffen' },
        { label: 'Eigenes Labor', href: '/labor', description: 'Zahnersatz aus Meisterhand im Haus' },
        { label: 'Patientenservice', href: '/service', description: 'Formulare, Erinnerungen, Kostenberatung' },
      ],
    },
    { label: 'Leistungen', href: '/leistungen' },
    {
      label: 'Ratgeber',
      href: '/ratgeber',
      children: [
        { label: 'Wo tut’s weh?', href: '/ratgeber/zahnschema', description: 'Interaktives Zahnschema mit Erklärungen' },
        { label: 'Festzuschuss-Check', href: '/ratgeber/festzuschuss', description: 'Was zahlt die Kasse beim Zahnersatz?' },
        { label: 'Zahnersatz erklärt', href: '/ratgeber/zahnersatz', description: 'Krone, Brücke, Implantat, Prothese' },
        { label: 'Angst vor dem Zahnarzt?', href: '/ratgeber/angst-check', description: 'Anonymer Selbsttest' },
        { label: 'Putzuhr für Kinder', href: '/ratgeber/putzuhr', description: 'Zwei Minuten mit Begleitung' },
      ],
    },
    { label: 'Aktuelles', href: '/aktuelles' },
    { label: 'Kontakt', href: '/kontakt' },
  ],
  footer: [
    {
      title: 'Praxis',
      links: [
        { label: 'Über uns', href: '/praxis' },
        { label: 'Team', href: '/team' },
        { label: 'Labor', href: '/labor' },
        { label: 'Aktuelles', href: '/aktuelles' },
      ],
    },
    {
      title: 'Für Patienten',
      links: [
        { label: 'Termin buchen', href: '/termin' },
        { label: 'Notdienst', href: '/notdienst' },
        { label: 'Patientenservice & Formulare', href: '/service' },
        { label: 'Ratgeber', href: '/ratgeber' },
      ],
    },
    {
      title: 'Rechtliches',
      links: [
        { label: 'Impressum', href: '/impressum' },
        { label: 'Datenschutz', href: '/datenschutz' },
        { label: 'Barrierefreiheit', href: '/barrierefreiheit' },
      ],
    },
  ],
}

export const festzuschussSettings: FestzuschussSettings = {
  periods: [
    {
      validFrom: '2020-10-01',
      label: 'Bewilligung bis 31. Dezember 2026',
      base: 60,
      bonus5: 70,
      bonus10: 75,
      hardship: 100,
    },
    {
      validFrom: '2027-01-01',
      label: 'Bewilligung ab 1. Januar 2027',
      base: 50,
      bonus5: 60,
      bonus10: 65,
      hardship: 100,
    },
  ],
  exampleRegelversorgung: 1000,
  exampleLabel: 'Rechenbeispiel: Die Regelversorgung für Ihren Befund kostet 1.000 €.',
  note:
    'Der Festzuschuss richtet sich nach dem Befund und der sogenannten Regelversorgung, nicht nach der Versorgung, die Sie wählen. Wie hoch Ihr Eigenanteil tatsächlich ist, steht erst im Heil- und Kostenplan, den wir vor jeder Behandlung für Sie erstellen und den Ihre Krankenkasse genehmigt. Für den 10-Jahres-Bonus gilt eine einmalige Lücke im Bonusheft in der Regel als unschädlich – fragen Sie im Zweifel Ihre Krankenkasse.',
  sources: [
    { label: 'dentolo: Gesundheitsreform und Zahnersatz', href: 'https://www.dentolo.de/ratgeber/gesundheitsreform-zahnersatz/' },
    { label: 'zahnzusatz.plus: Festzuschuss beim Zahnersatz', href: 'https://zahnzusatz.plus/ratgeber/zahnersatz/festzuschuss/' },
  ],
}

export const documents: Document[] = [
  {
    title: 'Anamnesebogen',
    description: 'Fragen zu Ihrer Gesundheit. Gern schon zu Hause ausfüllen und zum ersten Termin mitbringen.',
    href: '/documents/Anamnese-zahnarzt-wanderup.pdf',
    meta: 'PDF',
  },
  {
    title: 'Begrüßungsformular für neue Patienten',
    description: 'Die wichtigsten ersten Informationen zu Ihrer Person und Ihrer Versicherung.',
    href: '/documents/Begrueßungsformular-zahnarzt-wanderup.pdf',
    meta: 'PDF',
  },
]

export const patientServices: PatientService[] = [
  {
    title: 'Online-Terminbuchung',
    text: 'Freie Termine rund um die Uhr ansehen und buchen – ohne Registrierung, bestätigt per SMS-Code.',
    icon: 'CalendarCheck',
  },
  {
    title: 'Wir sprechen Ihre Sprache',
    text: 'Wenn Sie Dänisch, Schwedisch, Norwegisch oder Englisch sprechen: Wir verstehen Sie in all diesen Sprachen.',
    icon: 'Languages',
  },
  {
    title: 'Recall-System',
    text: 'Auf Wunsch erinnern wir Sie per SMS, Brief oder Telefon an die nächste Kontrolle oder Zahnreinigung. So bleibt Ihr Bonusheft lückenlos.',
    icon: 'BellRing',
  },
  {
    title: 'Erinnerungsservice',
    text: 'Vor längeren Behandlungen rufen wir Sie am Vortag kurz an, damit Sie Ihren Kopf für anderes frei haben.',
    icon: 'PhoneCall',
  },
  {
    title: 'Beratung zu Kosten',
    text: 'Unsere Praxismanagerin erstellt vor jedem Behandlungsabschnitt einen schriftlichen Kostenplan, klärt Zuschüsse von Krankenkasse und Beihilfe und stellt Ihnen Zahlungs- und Finanzierungsmöglichkeiten vor.',
    icon: 'Calculator',
  },
  {
    title: 'Auch nach der Rechnung für Sie da',
    text: 'Wir kommunizieren mit Ihrer Versicherung, wenn es nach der Rechnungsstellung Fragen gibt.',
    icon: 'FileCheck2',
  },
]

/** gallery of the practice rooms (crawl → galleries.praxisraeume) */
export const roomGallery = [
  { src: 'gallery_praxisraeume_1_Zahnarzt_Wanderup-82.jpg', alt: 'Die Praxis von außen: ein roter Klinkerbungalow mit Solardach, davor gepflasterte Parkplätze und herbstliche Bäume.' },
  { src: 'gallery_praxisraeume_Praxisraeume-Zahnarzt-Flensburg-Wanderup-Warten-1.jpg', alt: 'Das Wartezimmer mit gemütlichen Sesseln, Teppich und großen Fenstern.' },
  { src: 'gallery_praxisraeume_Praxisraeume-Zahnarzt-Flensburg-Wanderup-Flur-1.jpg', alt: 'Heller Flur der Praxis mit Bildern an den Wänden und einer weißen Orchidee.' },
  { src: 'gallery_praxisraeume_Zahnarzt_Wanderup-72.jpg', alt: 'Behandlungszimmer mit blauem Behandlungsstuhl, Dentalmikroskop und Monitor, an der Wand ein farbenfrohes Bild, durch das Fenster Blick ins Grüne.' },
  { src: 'gallery_praxisraeume_Zahnarzt_Wanderup-73.jpg', alt: 'Behandlungszimmer mit blau-weißem Behandlungsstuhl vor einer grauen Wand mit großem abstraktem Bild in Blau- und Goldtönen.' },
  { src: 'gallery_praxisraeume_Zahnarzt_Wanderup-74.jpg', alt: 'Behandlungszimmer mit grauem Behandlungsstuhl und Mikroskop, an der grauen Wand ein Bild mit Orangen.' },
  { src: 'gallery_praxisraeume_Zahnarzt_Wanderup-75.jpg', alt: 'Nahaufnahme einer Behandlungseinheit mit Instrumenten und kleinem Bildschirm, im Hintergrund das Mikroskop.' },
  { src: 'gallery_praxisraeume_Zahnarzt_Wanderup-77.jpg', alt: 'Helles Behandlungszimmer mit braunem Behandlungsstuhl und einer Pflanze auf der Fensterbank.' },
  { src: 'gallery_praxisraeume_Zahnarzt_Wanderup-79.jpg', alt: 'Behandlungszimmer mit braunem Behandlungsstuhl, Behandlungseinheit und einem farbigen Gemälde an der Wand.' },
  { src: 'gallery_praxisraeume_Zahnarzt_Wanderup-84.jpg', alt: 'Der Garten hinter der Praxis mit gepflegtem Rasen und einem großen, schirmförmig geschnittenen Baum.' },
  { src: '2026_01_250220_Zahnarzt_Wanderup_1920px-24.jpg', alt: 'Der Eingangsbereich der Praxis mit Holzboden, gerahmten Bildern und Blick in den Flur.' },
]

/** photos of the in-house lab (crawl → pages/unsere-zahntechnik) */
export const labGallery = [
  { src: '2026_01_250522_Zahnarzt_Wanderup_Labor-36.jpg', alt: 'Die Zahntechniker Imke Hansen und Michael Arp stehen lachend nebeneinander im Labor.' },
  { src: '2026_01_250522_Zahnarzt_Wanderup_Labor-12.jpg', alt: 'Bildschirm mit dem 3D-Modell einer Zahnreihe in der CAD-Software.' },
  { src: '2026_01_250522_Zahnarzt_Wanderup_Labor-39.jpg', alt: 'Die Fräsmaschinen des Labors auf der Arbeitsplatte, darunter die inLab MC X5.' },
  { src: '2026_01_250522_Zahnarzt_Wanderup_Labor-27.jpg', alt: 'Nahaufnahme: Eine Hand hält eine Brücke aus Keramik mit einem Pinsel zur Charakterisierung.' },
  { src: '2026_01_250522_Zahnarzt_Wanderup_Labor-17.jpg', alt: 'Nahaufnahme einer Fräse, die einen Keramikrohling bearbeitet.' },
  { src: '2026_01_250522_Zahnarzt_Wanderup_Labor-26.jpg', alt: 'Zahntechnikerin Imke Hansen prüft eine Arbeit unter der Lupenleuchte.' },
]
