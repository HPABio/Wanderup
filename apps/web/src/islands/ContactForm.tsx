/**
 * Contact form → POST /api/contact (stored in the CMS "messages" collection when CMS_URL is set).
 * Accessible validation: errors are tied to fields with aria-describedby, the first invalid field gets focus,
 * and the outcome is announced. A hidden honeypot field catches simple bots.
 */
import { useId, useRef, useState, type FormEvent } from 'react'
import { CircleCheck, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

type Status = 'idle' | 'sending' | 'sent' | 'error'
type Errors = Partial<Record<'name' | 'email' | 'message' | 'consent', string>>

const subjects = ['Allgemeine Frage', 'Terminwunsch oder Terminänderung', 'Rechnung und Kosten', 'Lob oder Kritik']

export default function ContactForm({ phone }: { phone: { display: string; e164: string } }) {
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Errors>({})

  const validate = (data: FormData): Errors => {
    const e: Errors = {}
    if (!String(data.get('name') ?? '').trim()) e.name = 'Bitte geben Sie Ihren Namen an.'
    const email = String(data.get('email') ?? '').trim()
    if (!email) e.email = 'Bitte geben Sie Ihre E-Mail-Adresse an, damit wir antworten können.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Die E-Mail-Adresse scheint nicht vollständig zu sein, z. B. name@beispiel.de.'
    if (String(data.get('message') ?? '').trim().length < 5) e.message = 'Bitte schreiben Sie uns kurz, worum es geht.'
    if (!data.get('consent')) e.consent = 'Bitte bestätigen Sie, dass Sie die Datenschutzhinweise gelesen haben.'
    return e
  }

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const form = ev.currentTarget
    const data = new FormData(form)
    const e = validate(data)
    setErrors(e)
    const firstInvalid = Object.keys(e)[0]
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data.entries())),
      })
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean }
      if (!res.ok || !json.ok) throw new Error('send failed')
      setStatus('sent')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-2xl border border-marsch/30 bg-marsch-hell p-6">
        <p className="flex items-center gap-2 font-display text-lg font-semibold text-tiefsee">
          <CircleCheck className="size-5 text-marsch" aria-hidden="true" />
          Nachricht gesendet
        </p>
        <p className="mt-2 text-tiefsee">Danke! Wir melden uns in der Regel innerhalb von zwei Werktagen bei Ihnen.</p>
        <Button variant="link" className="mt-2 px-0" onClick={() => setStatus('idle')}>
          Weitere Nachricht schreiben
        </Button>
      </div>
    )
  }

  const field = (name: keyof Errors) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${id}-${name}-error` : undefined,
  })
  const ErrorText = ({ name }: { name: keyof Errors }) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} className="mt-1.5 text-sm font-semibold text-destructive">
        {errors[name]}
      </p>
    ) : null
  const inputCls = 'h-12 text-base'

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      <p className="rounded-xl bg-duene p-4 text-sm text-tiefsee">
        Bitte schreiben Sie keine Angaben zu Ihrer Gesundheit in dieses Formular. Für Fragen zu Beschwerden oder Befunden
        rufen Sie uns besser an.
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="font-semibold">
            Name <span className="font-normal text-watt">(Pflicht)</span>
          </label>
          <Input id={`${id}-name`} name="name" autoComplete="name" className={cn(inputCls, 'mt-1.5')} {...field('name')} />
          <ErrorText name="name" />
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className="font-semibold">
            Telefon <span className="font-normal text-watt">(freiwillig)</span>
          </label>
          <Input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" className={cn(inputCls, 'mt-1.5')} />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-email`} className="font-semibold">
          E-Mail <span className="font-normal text-watt">(Pflicht)</span>
        </label>
        <Input id={`${id}-email`} name="email" type="email" autoComplete="email" className={cn(inputCls, 'mt-1.5')} {...field('email')} />
        <ErrorText name="email" />
      </div>
      <div>
        <label htmlFor={`${id}-subject`} className="font-semibold">
          Worum geht es?
        </label>
        <select
          id={`${id}-subject`}
          name="subject"
          className="mt-1.5 h-12 w-full rounded-md border border-input bg-papier px-3 text-base"
          defaultValue={subjects[0]}
        >
          {subjects.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-message`} className="font-semibold">
          Ihre Nachricht <span className="font-normal text-watt">(Pflicht)</span>
        </label>
        <Textarea id={`${id}-message`} name="message" rows={6} className="mt-1.5 text-base" {...field('message')} />
        <ErrorText name="message" />
      </div>
      {/* honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="consent" value="yes" className="mt-1 size-5 shrink-0 accent-kittel" {...field('consent')} />
          <span>
            Ich habe die <a href="/datenschutz" className="font-semibold text-kittel">Datenschutzhinweise</a> gelesen und bin
            einverstanden, dass meine Angaben zur Beantwortung gespeichert werden.
          </span>
        </label>
        <ErrorText name="consent" />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={status === 'sending'}>
          <Send aria-hidden="true" />
          {status === 'sending' ? 'Wird gesendet …' : 'Nachricht senden'}
        </Button>
        <div aria-live="assertive" className="text-sm">
          {status === 'error' && (
            <p className="font-semibold text-destructive">
              Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es später erneut oder rufen Sie uns an:{' '}
              <a href={`tel:${phone.e164}`} className="underline">
                {phone.display}
              </a>
            </p>
          )}
        </div>
      </div>
    </form>
  )
}
