/**
 * Anonymous dental-anxiety self-check. Scored entirely in the browser, nothing is stored or sent.
 * Not a diagnostic instrument – it helps people put feelings into words and see what the practice offers.
 */
import { useId, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

const questions = [
  'Wenn ich an meinen nächsten Zahnarzttermin denke, werde ich unruhig.',
  'Ich schiebe Termine beim Zahnarzt auf, auch wenn ich Beschwerden habe.',
  'Im Wartezimmer fällt es mir schwer, ruhig zu bleiben.',
  'Das Geräusch des Bohrers macht mir Angst.',
  'Ich habe Sorge, dass die Behandlung wehtut.',
  'Ich fühle mich auf dem Behandlungsstuhl ausgeliefert.',
  'Ich schäme mich für den Zustand meiner Zähne.',
]
const scale = ['Trifft nicht zu', 'Trifft kaum zu', 'Teils, teils', 'Trifft eher zu', 'Trifft genau zu']

const bands = [
  { max: 7, title: 'Eher gelassen', text: 'Sie gehen recht entspannt zum Zahnarzt. Wenn Sie doch einmal etwas beunruhigt, sagen Sie es uns – wir nehmen uns die Zeit.' },
  { max: 17, title: 'Etwas angespannt', text: 'Ein mulmiges Gefühl kennen viele. Es hilft oft schon, vorher genau zu wissen, was passiert, und Pausen vereinbaren zu können.' },
  { max: 28, title: 'Deutliche Angst', text: 'Ihre Angst ist ernst zu nehmen – und Sie sind damit nicht allein. Erzählen Sie uns beim ersten Gespräch davon. Gemeinsam finden wir ein Vorgehen, mit dem Sie sich sicherer fühlen.' },
]
const offers = [
  'Ein erstes Gespräch ohne Behandlung, nur zum Kennenlernen',
  'Wir erklären jeden Schritt, bevor wir ihn machen',
  'Ein vereinbartes Handzeichen für eine Pause',
  'Termine mit mehr Zeit, wenn Sie das brauchen',
]

export default function AnxietyCheck() {
  const uid = useId()
  const [answers, setAnswers] = useState<(number | undefined)[]>(Array(questions.length).fill(undefined))
  const [index, setIndex] = useState(0)
  const done = index >= questions.length
  const score = answers.reduce<number>((a, b) => a + (b ?? 0), 0)
  const band = bands.find((b) => score <= b.max) ?? bands[bands.length - 1]

  const answer = (value: number) => {
    setAnswers((prev) => prev.map((v, i) => (i === index ? value : v)))
    setTimeout(() => setIndex((i) => i + 1), 150)
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-linie p-6 sm:p-8" aria-live="polite">
        <p className="text-sm font-semibold text-watt">Ihr Ergebnis</p>
        <h2 className="mt-1 text-2xl">{band.title}</h2>
        <p className="mt-3 max-w-prose text-lg">{band.text}</p>
        <h3 className="mt-8 text-lg">Was wir Ihnen anbieten können</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {offers.map((o) => (
            <li key={o} className="rounded-xl bg-duene p-4 text-tiefsee">
              {o}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="/termin?anliegen=neu" className="inline-flex h-11 items-center justify-center rounded-lg bg-kittel px-5 font-semibold text-papier no-underline hover:bg-kittel-hell">
            Kennenlern-Termin buchen
          </a>
          <Button
            variant="outline"
            onClick={() => {
              setAnswers(Array(questions.length).fill(undefined))
              setIndex(0)
            }}
          >
            Noch einmal beantworten
          </Button>
        </div>
        <p className="mt-6 text-sm text-watt">Keine Diagnose. Ihre Antworten wurden nicht gespeichert oder übertragen.</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-linie p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4 text-sm text-watt">
        <span>
          Frage {index + 1} von {questions.length}
        </span>
        {index > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setIndex((i) => i - 1)}>
            <ArrowLeft aria-hidden="true" />
            Zurück
          </Button>
        )}
      </div>
      <Progress value={(index / questions.length) * 100} className="mt-3 h-2" aria-label="Fortschritt" />
      <fieldset className="mt-8" key={index}>
        <legend className="font-display text-xl font-semibold sm:text-2xl">{questions[index]}</legend>
        <div className="mt-6 grid gap-2 sm:grid-cols-5">
          {scale.map((label, value) => {
            const id = `${uid}-${index}-${value}`
            const checked = answers[index] === value
            return (
              <div key={label}>
                <input id={id} type="radio" name={`${uid}-q${index}`} className="peer sr-only" checked={checked} onChange={() => answer(value)} />
                <label
                  htmlFor={id}
                  className={cn(
                    'flex h-full min-h-14 cursor-pointer items-center justify-center rounded-xl border p-3 text-center text-sm font-semibold transition-colors duration-150',
                    'peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-kittel',
                    checked ? 'border-kittel bg-kittel text-papier' : 'border-linie hover:border-kittel/50 hover:bg-nebel',
                  )}
                >
                  {label}
                </label>
              </div>
            )
          })}
        </div>
      </fieldset>
      <p className="mt-6 text-sm text-watt">Anonym: Die Auswertung passiert nur in Ihrem Browser.</p>
    </div>
  )
}
