/**
 * Bonusheft- / Festzuschuss-Check: shows the subsidy percentage for both periods side by side
 * (rates come from the CMS, so a law change needs no deployment). Runs entirely in the browser.
 */
import { useId, useState } from 'react'
import type { FestzuschussSettings } from '@wanderup/content/types'
import { bonusLevels, euro, example, formatDate, percentFor, type BonusLevel } from '@wanderup/content/festzuschuss'
import { cn } from '@/lib/utils'

export default function FestzuschussCheck({ settings }: { settings: FestzuschussSettings }) {
  const uid = useId()
  const [level, setLevel] = useState<BonusLevel>('five')
  const [hardship, setHardship] = useState(false)
  const periods = [...settings.periods].sort((a, b) => a.validFrom.localeCompare(b.validFrom)).slice(-2)
  const results = periods.map((p) => {
    const percent = percentFor(p, level, hardship)
    return { p, percent, ...example(settings.exampleRegelversorgung, percent) }
  })
  const [older, newer] = results
  const diff = older && newer ? newer.ownShareOfRegelversorgung - older.ownShareOfRegelversorgung : 0

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12">
      <div className="flex flex-col gap-8">
        <fieldset>
          <legend className="font-display text-lg font-semibold">Wie lange ist Ihr Bonusheft lückenlos?</legend>
          <div className="mt-3 flex flex-col gap-2">
            {bonusLevels.map((b) => {
              const id = `${uid}-${b.value}`
              const checked = level === b.value
              return (
                <div key={b.value}>
                  <input id={id} type="radio" name={`${uid}-level`} className="peer sr-only" checked={checked} onChange={() => setLevel(b.value)} />
                  <label
                    htmlFor={id}
                    className={cn(
                      'flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 transition-colors duration-150',
                      'peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-kittel',
                      checked ? 'border-kittel bg-duene' : 'border-linie hover:border-kittel/50',
                    )}
                  >
                    <span>
                      <span className="block font-semibold">{b.label}</span>
                      <span className="text-sm text-watt">{b.description}</span>
                    </span>
                    <span aria-hidden="true" className={cn('size-5 rounded-full border-2', checked ? 'border-kittel bg-kittel ring-3 ring-inset ring-papier' : 'border-input')} />
                  </label>
                </div>
              )
            })}
          </div>
        </fieldset>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-linie p-4">
          <input type="checkbox" className="mt-1 size-5 shrink-0 accent-kittel" checked={hardship} onChange={(e) => setHardship(e.target.checked)} />
          <span>
            <span className="block font-semibold">Härtefall</span>
            <span className="text-sm text-watt">Bei geringem Einkommen kann die Krankenkasse den doppelten Festzuschuss zahlen.</span>
          </span>
        </label>
      </div>

      <div aria-live="polite">
        <div className="grid gap-4 sm:grid-cols-2">
          {results.map((r, i) => (
            <div key={r.p.validFrom} className={cn('rounded-2xl p-6', i === results.length - 1 ? 'border-2 border-kittel bg-papier' : 'bg-nebel')}>
              <p className="text-sm font-semibold text-watt">{r.p.label}</p>
              <p className="mt-2 font-display text-[3.5rem] font-semibold leading-none text-kittel tabular">{r.percent} %</p>
              <p className="mt-2 text-sm text-watt">der Kosten der Regelversorgung</p>
              <dl className="mt-5 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-linie pt-4 text-sm tabular">
                <dt>Festzuschuss im Beispiel</dt>
                <dd className="text-right font-semibold">{euro(r.subsidy)}</dd>
                <dt>Ihr Anteil an der Regelversorgung</dt>
                <dd className="text-right font-semibold">{euro(r.ownShareOfRegelversorgung)}</dd>
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-watt">{settings.exampleLabel}</p>
        {diff > 0 && newer && (
          <p className="mt-4 rounded-xl bg-duene p-4 text-tiefsee">
            Wird Ihr Heil- und Kostenplan erst ab dem {formatDate(newer.p.validFrom)} genehmigt, zahlen Sie in diesem Beispiel{' '}
            <strong>{euro(diff)} mehr</strong> selbst. Sprechen Sie uns an, wenn bei Ihnen Zahnersatz ansteht.
          </p>
        )}
        {diff === 0 && hardship && <p className="mt-4 rounded-xl bg-duene p-4 text-tiefsee">Im Härtefall ändert sich am Zuschuss nichts.</p>}
        <p className="mt-6 text-sm text-watt">{settings.note}</p>
        {settings.sources.length > 0 && (
          <p className="mt-3 text-sm text-watt">
            Quellen:{' '}
            {settings.sources.map((s, i) => (
              <span key={s.href}>
                {i > 0 && ', '}
                <a href={s.href} target="_blank" rel="noopener" className="text-kittel">
                  {s.label}
                </a>
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  )
}
