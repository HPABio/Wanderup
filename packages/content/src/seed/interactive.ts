/**
 * Content for the interactive features: Termin-Assistent reasons, the "Wo tut's weh?" tooth chart
 * and the urgency routing. All of it is editable in the CMS; these are the initial values.
 *
 * The tooth chart gives orientation only. Wording is deliberately cautious ("häufige Ursachen",
 * "kann") and never diagnoses.
 */
import type { BookingReason, ToothRegion, UrgencyRule } from '../types'

export const bookingReasons: BookingReason[] = [
  {
    slug: 'schmerzen',
    label: 'Schmerzen oder Beschwerden',
    description: 'Zahnschmerzen, Schwellung, abgebrochener Zahn oder verlorene Füllung',
    icon: 'Zap',
    drFlexType: 'Schmerzen und Beschwerden',
    audience: 'alle',
    urgent: true,
    note: 'Bei starken Schmerzen, Schwellung oder Fieber rufen Sie uns bitte direkt an – wir finden zeitnah einen Termin.',
    prepare: ['Gesundheitskarte', 'Liste Ihrer Medikamente', 'Wenn vorhanden: Bonusheft'],
    order: 1,
  },
  {
    slug: 'kontrolle',
    label: 'Kontrolle',
    description: 'Die regelmäßige Vorsorgeuntersuchung – für Patientinnen und Patienten unserer Praxis',
    icon: 'ClipboardCheck',
    drFlexType: 'Kontrolle / Vorsorge - Bestandspatient',
    audience: 'bestand',
    urgent: false,
    prepare: ['Gesundheitskarte', 'Bonusheft für den Stempel'],
    order: 2,
  },
  {
    slug: 'pzr',
    label: 'Professionelle Zahnreinigung',
    description: 'Gründliche Reinigung durch unser Prophylaxe-Team – für Patientinnen und Patienten unserer Praxis',
    icon: 'Sparkle',
    drFlexType: 'Professionelle Zahnreinigung - Bestandspatient',
    audience: 'bestand',
    urgent: false,
    note: 'Die Termine für die Zahnreinigung sind gefragt. Buchen Sie am besten früh.',
    prepare: ['Gesundheitskarte'],
    order: 3,
  },
  {
    slug: 'kinder',
    label: 'Kinderprophylaxe',
    description: 'Vorsorge für Kinder und Jugendliche von 6 bis 17 Jahren',
    icon: 'Smile',
    drFlexType: 'Kinderprophylaxe (6-17 Jahre)',
    audience: 'kinder',
    urgent: false,
    note: 'Für Kinder unter 6 Jahren vereinbaren Sie den Termin bitte telefonisch.',
    prepare: ['Gesundheitskarte Ihres Kindes', 'Das Lieblingskuscheltier darf gern mitkommen'],
    order: 4,
  },
  {
    slug: 'neu',
    label: 'Neu bei uns',
    description: 'Erste Untersuchung und Kennenlernen für neue Patientinnen und Patienten',
    icon: 'UserRoundPlus',
    drFlexType: 'Vorsorge Neu-Patient',
    audience: 'neu',
    urgent: false,
    prepare: [
      'Gesundheitskarte',
      'Ausgefüllter Anamnesebogen (zum Herunterladen unter Patientenservice)',
      'Bonusheft und – wenn vorhanden – aktuelle Röntgenbilder',
      'Liste Ihrer Medikamente',
    ],
    order: 5,
  },
  {
    slug: 'zweitmeinung',
    label: 'Zweitmeinung',
    description: 'Sie haben einen Behandlungsvorschlag und möchten eine zweite Einschätzung',
    icon: 'MessagesSquare',
    drFlexType: 'Zweitmeinung',
    audience: 'alle',
    urgent: false,
    prepare: ['Heil- und Kostenplan oder Behandlungsvorschlag', 'Vorhandene Röntgenbilder und Befunde', 'Gesundheitskarte'],
    order: 6,
  },
]

export const toothRegions: ToothRegion[] = [
  {
    id: 'oben-vorne',
    label: 'Oben vorne',
    where: 'Schneidezähne und Eckzähne im Oberkiefer',
    causes: [
      { title: 'Karies zwischen den Zähnen', text: 'Beginnt oft unbemerkt in den Zwischenräumen und macht sich erst spät bemerkbar.', serviceSlug: 'fuellungen' },
      { title: 'Abgebrochene Ecke', text: 'Kleine Defekte lassen sich meist mit zahnfarbenem Kunststoff oder Keramik ergänzen.', serviceSlug: 'zahnersatz' },
      { title: 'Empfindliche Zahnhälse', text: 'Freiliegende Zahnhälse reagieren auf Kälte, Wärme oder Süßes.', serviceSlug: 'prophylaxe' },
      { title: 'Verfärbungen', text: 'Kaffee, Tee oder ein abgestorbener Zahnnerv können Zähne dunkler wirken lassen.', serviceSlug: 'bleaching' },
    ],
    hint: 'Nach einem Unfall: Zahnstücke feucht aufbewahren (zum Beispiel in kalter Milch) und uns sofort anrufen.',
  },
  {
    id: 'oben-seitlich',
    label: 'Oben seitlich',
    where: 'kleine Backenzähne im Oberkiefer',
    causes: [
      { title: 'Karies oder alte Füllung', text: 'Undichte Füllungsränder lassen Bakterien unter die Füllung.', serviceSlug: 'fuellungen' },
      { title: 'Riss im Zahn', text: 'Kurzer, scharfer Schmerz beim Kauen kann auf einen Haarriss hindeuten.', serviceSlug: 'cerec' },
      { title: 'Druck aus der Kieferhöhle', text: 'Bei Schnupfen können sich die oberen Backenzähne „mitschmerzend“ anfühlen.' },
    ],
  },
  {
    id: 'oben-hinten',
    label: 'Oben hinten',
    where: 'große Backenzähne und Weisheitszähne im Oberkiefer',
    causes: [
      { title: 'Entzündeter Zahnnerv', text: 'Pochender Schmerz, der nachts stärker wird oder lange nach Kälte anhält.', serviceSlug: 'wurzelbehandlung' },
      { title: 'Tiefe Karies', text: 'Große Backenzähne haben tiefe Furchen, in denen Karies leicht entsteht.', serviceSlug: 'fuellungen' },
      { title: 'Gebrochener Zahn oder Krone', text: 'Stark gefüllte Zähne können brechen und brauchen oft eine Krone.', serviceSlug: 'zahnersatz' },
      { title: 'Weisheitszahn', text: 'Druckgefühl oder Schwellung hinten im Kiefer. Wir sehen ihn uns an.' },
    ],
  },
  {
    id: 'unten-vorne',
    label: 'Unten vorne',
    where: 'Schneidezähne und Eckzähne im Unterkiefer',
    causes: [
      { title: 'Zahnstein', text: 'Setzt sich besonders hinter den unteren Schneidezähnen an und reizt das Zahnfleisch.', serviceSlug: 'prophylaxe' },
      { title: 'Zahnfleischrückgang', text: 'Längere Zähne und empfindliche Hälse können auf eine Parodontitis hinweisen.', serviceSlug: 'parodontitis' },
      { title: 'Lockere Zähne', text: 'Ein Zeichen für Knochenabbau – bitte nicht abwarten.', serviceSlug: 'parodontitis' },
    ],
    hint: 'Nach einem Unfall: Zahnstücke feucht aufbewahren (zum Beispiel in kalter Milch) und uns sofort anrufen.',
  },
  {
    id: 'unten-seitlich',
    label: 'Unten seitlich',
    where: 'kleine Backenzähne im Unterkiefer',
    causes: [
      { title: 'Karies oder alte Füllung', text: 'Häufigster Grund für Schmerzen bei Süßem oder Kälte.', serviceSlug: 'fuellungen' },
      { title: 'Keilförmige Defekte', text: 'Starkes Putzen oder Knirschen kann den Zahnhals abtragen.', serviceSlug: 'kiefergelenk' },
      { title: 'Überempfindlichkeit', text: 'Kurzer, ziehender Schmerz, der schnell wieder abklingt.', serviceSlug: 'prophylaxe' },
    ],
  },
  {
    id: 'unten-hinten',
    label: 'Unten hinten',
    where: 'große Backenzähne und Weisheitszähne im Unterkiefer',
    causes: [
      { title: 'Entzündeter Zahnnerv', text: 'Anhaltender, pochender Schmerz, oft nachts. Eine Wurzelbehandlung kann den Zahn erhalten.', serviceSlug: 'wurzelbehandlung' },
      { title: 'Weisheitszahn', text: 'Ein teilweise durchgebrochener Weisheitszahn kann sich entzünden und beim Öffnen schmerzen.' },
      { title: 'Zahnfleischtasche', text: 'Tiefe Taschen an den Backenzähnen sind typisch für Parodontitis.', serviceSlug: 'parodontitis' },
      { title: 'Knirschen', text: 'Pressen in der Nacht überlastet die Backenzähne und das Kiefergelenk.', serviceSlug: 'kiefergelenk' },
    ],
  },
  {
    id: 'zahnfleisch',
    label: 'Zahnfleisch',
    where: 'Zahnfleisch und Zahnhalteapparat',
    causes: [
      { title: 'Zahnfleischbluten', text: 'Blutet es beim Putzen, ist das Zahnfleisch meist entzündet.', serviceSlug: 'parodontitis' },
      { title: 'Rückgang und lockere Zähne', text: 'Kann auf eine Parodontitis hindeuten, die behandelt werden sollte.', serviceSlug: 'parodontitis' },
      { title: 'Druckstellen durch die Prothese', text: 'Eine Prothese kann mit der Zeit nicht mehr gut sitzen. Wir passen sie an.', serviceSlug: 'gutowski-prothesen' },
      { title: 'Entzündung am Implantat', text: 'Rötung oder Bluten am Implantat bitte zeitnah ansehen lassen.', serviceSlug: 'zahnimplantat' },
    ],
  },
  {
    id: 'kiefergelenk',
    label: 'Kiefergelenk',
    where: 'Gelenk vor dem Ohr, Kaumuskeln',
    causes: [
      { title: 'Knacken oder Reiben', text: 'Geräusche beim Öffnen und Schließen des Mundes.', serviceSlug: 'kiefergelenk' },
      { title: 'Schmerzen beim Kauen', text: 'Verspannte Kaumuskeln, oft mit Kopf- oder Nackenschmerzen am Morgen.', serviceSlug: 'kiefergelenk' },
      { title: 'Zähneknirschen', text: 'Eine individuell angefertigte Aufbissschiene kann die Zähne schützen.', serviceSlug: 'kiefergelenk' },
    ],
  },
]

export const urgencyRules: UrgencyRule[] = [
  {
    id: 'schwellung-fieber',
    symptom: 'Schwellung im Gesicht oder Hals mit Fieber, Atem- oder Schluckbeschwerden',
    level: 'notfall',
    advice: 'Bitte wählen Sie sofort 112 oder lassen Sie sich in eine Notaufnahme bringen.',
  },
  {
    id: 'blutung',
    symptom: 'Blutung, die trotz 30 Minuten Druck auf ein sauberes Tuch nicht aufhört',
    level: 'notfall',
    advice: 'Rufen Sie uns sofort an. Außerhalb der Sprechzeiten den zahnärztlichen Notdienst oder 112.',
  },
  {
    id: 'unfall',
    symptom: 'Zahn nach einem Sturz oder Schlag abgebrochen, gelockert oder ausgeschlagen',
    level: 'heute',
    advice: 'Zahnstücke feucht halten (kalte Milch) und uns sofort anrufen. Je schneller, desto besser.',
  },
  {
    id: 'pochend',
    symptom: 'Starke, pochende Schmerzen, die nachts wecken oder mit Schmerzmitteln kaum nachlassen',
    level: 'heute',
    advice: 'Rufen Sie uns heute an. Wir finden einen Termin – auch wenn der Kalender voll aussieht.',
  },
  {
    id: 'schwellung-leicht',
    symptom: 'Leichte Schwellung am Zahnfleisch ohne Fieber',
    level: 'heute',
    advice: 'Bitte rufen Sie uns heute an, damit wir die Entzündung früh ansehen können.',
  },
  {
    id: 'fuellung-weg',
    symptom: 'Füllung oder Krone herausgefallen, kaum Schmerzen',
    level: 'bald',
    advice: 'Buchen Sie online einen Termin für „Schmerzen und Beschwerden“ in den nächsten Tagen. Krone aufbewahren und mitbringen.',
  },
  {
    id: 'empfindlich',
    symptom: 'Empfindlich bei Kälte, Wärme oder Süßem',
    level: 'termin',
    advice: 'Das hat Zeit bis zur nächsten Kontrolle – buchen Sie gern online.',
  },
  {
    id: 'bluten',
    symptom: 'Zahnfleischbluten beim Putzen',
    level: 'termin',
    advice: 'Vereinbaren Sie eine Kontrolle. Eine Zahnreinigung hilft oft schon viel.',
  },
]
