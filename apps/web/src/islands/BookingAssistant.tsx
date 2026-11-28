/**
 * Termin-Assistent: a guided pre-step in front of the practice's Dr. Flex booking.
 *
 *  1. Anliegen     – the reason in patients' words (maps to a Dr. Flex appointment type)
 *  2. Vorbereitung – what to bring, urgent routing, who can book this type online
 *  3. Buchen       – consent note, then hand-off to Dr. Flex (new tab, or the embed script if configured)
 *
 * Nothing is sent anywhere before the final click. The phone number stays visible at every step.
 */
import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from 'motion/react'
import { ArrowLeft, Check, ExternalLink, Phone, TriangleAlert } from 'lucide-react'
import type { BookingReason, BookingReasonSlug, BookingSettings, EmergencyService, OpeningHours, Phone as PhoneT } from '@wanderup/content/types'
import { openState } from '@wanderup/content/hours'
import { Button } from '@/components/ui/button'
import { iconFor } from '@/lib/icons'
import { cn } from '@/lib/utils'

interface Props {
  reasons: BookingReason[]
  booking: BookingSettings
  phone: PhoneT
  emergency: EmergencyService
  hours: OpeningHours
  initialReason?: string
}

type Step = 1 | 2 | 3
const steps: { n: Step; label: string }[] = [
  { n: 1, label: 'Anliegen' },
  { n: 2, label: 'Vorbereitung' },
  { n: 3, label: 'Buchen' },
]

declare global {
  interface Window {
    toggleDrFlexAppointments?: (...args: unknown[]) => void
  }
}

export default function BookingAssistant({ reasons, booking, phone, emergency, hours, initialReason }: Props) {
  const sorted = [...reasons].sort((a, b) => a.order - b.order)
  const preset = sorted.find((r) => r.slug === initialReason)
  const [reason, setReason] = useState<BookingReason | undefined>(preset)
  const [step, setStep] = useState<Step>(preset ? 2 : 1)
  const [handedOff, setHandedOff] = useState(false)
  const reduce = useReducedMotion()
  const groupId = useId()
  const isOpen = openState(hours).kind === 'open'

  // keep the URL shareable (?anliegen=…) without adding history entries
  useEffect(() => {
    const url = new URL(window.location.href)
    if (reason) url.searchParams.set('anliegen', reason.slug)
    else url.searchParams.delete('anliegen')
    window.history.replaceState(null, '', url)
  }, [reason])

  // move focus to the new step's heading once it is mounted (AnimatePresence mounts it after the exit),
  // so screen reader and keyboard users follow along
  const focusNext = useRef(false)
  const headingRef = (el: HTMLHeadingElement | null) => {
    if (el && focusNext.current) {
      focusNext.current = false
      el.focus()
    }
  }
  const goTo = (n: Step) => {
    focusNext.current = true
    setStep(n)
  }

  const choose = (slug: BookingReasonSlug) => {
    setReason(sorted.find((r) => r.slug === slug))
    setHandedOff(false)
  }

  const handOff = () => {
    if (booking.mode === 'embed' && booking.embedScriptUrl) {
      const open = () => window.toggleDrFlexAppointments?.()
      if (window.toggleDrFlexAppointments) return open()
      const s = document.createElement('script')
      s.src = booking.embedScriptUrl
      s.async = true
      s.onload = open
      s.onerror = () => window.open(booking.profileUrl, '_blank', 'noopener')
      document.head.appendChild(s)
    } else {
      window.open(booking.profileUrl, '_blank', 'noopener')
    }
    setHandedOff(true)
  }

  const motionProps: HTMLMotionProps<'div'> = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const } },
        exit: { opacity: 0, y: -4, transition: { duration: 0.15, ease: [0.7, 0, 0.84, 0] as const } },
      }

  const PhoneLink = ({ className }: { className?: string }) => (
    <a href={`tel:${phone.e164}`} className={cn('font-semibold text-kittel underline underline-offset-4', className)}>
      {phone.display}
    </a>
  )

  return (
    <div className="overflow-hidden rounded-2xl border border-linie bg-papier shadow-[0_24px_60px_-40px_rgba(21,34,53,0.45)]">
      {/* progress */}
      <ol className="flex border-b border-linie bg-nebel" aria-label="Fortschritt">
        {steps.map((s) => {
          const done = s.n < step
          const current = s.n === step
          return (
            <li key={s.n} className="flex-1" aria-current={current ? 'step' : undefined}>
              <span
                className={cn(
                  'flex items-center gap-2 px-4 py-3.5 text-sm sm:px-6',
                  current ? 'bg-papier font-semibold text-tiefsee' : 'text-watt',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                    done && 'border-kittel bg-kittel text-papier',
                    current && 'border-kittel text-kittel',
                    !done && !current && 'border-input',
                  )}
                >
                  {done ? <Check className="size-4" /> : s.n}
                </span>
                <span className="hidden sm:inline">{s.label}</span>
                <span className="sr-only">
                  {' '}
                  Schritt {s.n} von 3{done ? ', erledigt' : ''}
                </span>
              </span>
            </li>
          )
        })}
      </ol>

      <div className="p-5 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          {step === 1 && (
            <motion.div key="s1" {...motionProps}>
              <fieldset>
                <legend>
                  <h2 ref={headingRef} tabIndex={-1} className="text-xl sm:text-2xl">
                    Worum geht es?
                  </h2>
                  <span className="mt-2 block text-watt">Wählen Sie das Anliegen, das am besten passt.</span>
                </legend>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {sorted.map((r) => {
                    const Icon = iconFor(r.icon)
                    const checked = reason?.slug === r.slug
                    const id = `${groupId}-${r.slug}`
                    return (
                      <div key={r.slug} className="relative">
                        <input
                          type="radio"
                          id={id}
                          name={`${groupId}-reason`}
                          value={r.slug}
                          checked={checked}
                          onChange={() => choose(r.slug)}
                          className="peer sr-only"
                        />
                        <label
                          htmlFor={id}
                          className={cn(
                            'flex h-full cursor-pointer items-start gap-4 rounded-xl border p-4 transition-colors duration-150',
                            'peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-kittel',
                            checked ? 'border-kittel bg-duene' : 'border-linie hover:border-kittel/50 hover:bg-nebel',
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'inline-flex size-10 shrink-0 items-center justify-center rounded-full',
                              r.urgent ? 'bg-leuchtfeuer-hell text-leuchtfeuer' : 'bg-nebel text-kittel',
                              checked && 'bg-papier',
                            )}
                          >
                            <Icon className="size-5" />
                          </span>
                          <span>
                            <span className="block font-semibold text-tiefsee">{r.label}</span>
                            <span className="mt-0.5 block text-sm text-watt">{r.description}</span>
                          </span>
                        </label>
                      </div>
                    )
                  })}
                </div>
              </fieldset>
              <div className="mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-watt">
                  Lieber telefonisch? <PhoneLink />
                </p>
                <Button size="lg" disabled={!reason} onClick={() => goTo(2)}>
                  Weiter
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && reason && (
            <motion.div key="s2" {...motionProps}>
              <h2 ref={headingRef} tabIndex={-1} className="text-xl sm:text-2xl">
                {reason.label}
              </h2>
              <p className="mt-2 text-watt">{reason.description}</p>

              {reason.urgent && (
                <div className="mt-6 rounded-xl border border-leuchtfeuer/35 bg-leuchtfeuer-hell p-5" role="note">
                  <p className="flex items-center gap-2 font-semibold text-tiefsee">
                    <TriangleAlert className="size-5 text-leuchtfeuer" aria-hidden="true" />
                    Starke Schmerzen, Schwellung oder Fieber?
                  </p>
                  {isOpen ? (
                    <p className="mt-2 text-tiefsee">
                      Bitte rufen Sie uns direkt an: <PhoneLink className="text-leuchtfeuer" />. Wir finden heute
                      eine Lösung.
                    </p>
                  ) : (
                    <p className="mt-2 text-tiefsee">
                      Wir sind gerade nicht erreichbar. Der zahnärztliche Notdienst hilft Ihnen weiter:{' '}
                      <a href={`tel:${emergency.phone.e164}`} className="font-semibold text-leuchtfeuer underline underline-offset-4">
                        {emergency.phone.display}
                      </a>
                      .
                    </p>
                  )}
                  <p className="mt-2 text-sm text-tiefsee/80">{emergency.lifeThreatening}</p>
                </div>
              )}

              {reason.audience === 'bestand' && (
                <p className="mt-6 rounded-xl bg-nebel p-4 text-sm text-tiefsee">
                  Diese Terminart ist für Patientinnen und Patienten, die schon bei uns waren. Zum ersten Mal hier? Dann
                  wählen Sie{' '}
                  <button type="button" className="font-semibold text-kittel underline underline-offset-4" onClick={() => choose('neu')}>
                    „Neu bei uns“
                  </button>
                  .
                </p>
              )}

              {reason.note && !reason.urgent && <p className="mt-6 rounded-xl bg-duene p-4 text-sm text-tiefsee">{reason.note}</p>}

              <h3 className="mt-8 text-lg">Bitte bringen Sie mit</h3>
              <ul className="mt-3 flex flex-col gap-2">
                {reason.prepare.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check className="mt-1 size-4 shrink-0 text-marsch" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button variant="ghost" onClick={() => goTo(1)}>
                  <ArrowLeft aria-hidden="true" />
                  Anderes Anliegen
                </Button>
                <Button size="lg" onClick={() => goTo(3)}>
                  Weiter zur Buchung
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && reason && (
            <motion.div key="s3" {...motionProps}>
              <h2 ref={headingRef} tabIndex={-1} className="text-xl sm:text-2xl">
                Freien Termin wählen
              </h2>
              <p className="mt-2 max-w-prose text-watt">
                Die Online-Buchung läuft über Dr. Flex und ist direkt mit unserem Terminkalender verbunden. Wählen Sie dort
                die Terminart:
              </p>
              <p className="mt-4 inline-flex rounded-lg border border-kittel/30 bg-duene px-4 py-2.5 font-semibold text-kittel">
                {reason.drFlexType}
              </p>
              <ol className="mt-6 flex flex-col gap-2 text-tiefsee">
                <li>1. Terminart und freien Termin auswählen</li>
                <li>2. Name und Kontaktdaten eingeben – ohne Registrierung</li>
                <li>3. Mit dem Code bestätigen, den Sie per SMS erhalten</li>
              </ol>
              <p className="mt-6 max-w-prose rounded-xl bg-nebel p-4 text-sm text-watt">{booking.consentNote}</p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button size="lg" onClick={handOff}>
                  Weiter zu Dr. Flex
                  <ExternalLink aria-hidden="true" />
                </Button>
                <a
                  href={`tel:${phone.e164}`}
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-lg border border-kittel/30 px-6 font-semibold text-kittel no-underline hover:bg-nebel"
                >
                  <Phone className="size-5" aria-hidden="true" />
                  Lieber anrufen
                </a>
              </div>
              <p className="mt-3 text-sm text-watt" aria-live="polite">
                {handedOff
                  ? 'Die Terminbuchung wurde in einem neuen Fenster geöffnet. Kein Fenster zu sehen? Prüfen Sie den Pop-up-Blocker oder rufen Sie uns an.'
                  : 'Öffnet in einem neuen Fenster.'}
              </p>
              <Button variant="ghost" className="mt-6" onClick={() => goTo(2)}>
                <ArrowLeft aria-hidden="true" />
                Zurück
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
