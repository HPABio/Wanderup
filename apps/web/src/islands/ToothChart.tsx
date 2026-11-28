/**
 * "Wo tut's weh?" – interactive, accessible tooth chart (FDI), entirely client-side.
 *
 * Accessibility (WCAG 2.1 AA):
 *  - the chart is ONE tab stop (roving tabindex); arrow keys move between teeth, Enter/Space selects
 *  - every tooth has a spoken label ("Zahn 36 – unten links, erster großer Backenzahn") and aria-pressed
 *  - a plain list of regions (radio group) offers the same choice without the drawing
 *  - the result is announced via aria-live; colour is never the only signal (outline weight changes too)
 *  - no animation beyond 150ms colour transitions; nothing is stored or sent
 */
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { CalendarCheck, Phone, ArrowRight, Info } from 'lucide-react'
import { archGeometry, teeth, toothByFdi, toothDetail, toothOutline } from '@wanderup/content/teeth'
import type { EmergencyService, Phone as PhoneT, ToothRegion, ToothRegionId, UrgencyRule } from '@wanderup/content/types'
import { cn } from '@/lib/utils'

interface Props {
  regions: ToothRegion[]
  urgencyRules: UrgencyRule[]
  services: { slug: string; title: string }[]
  phone: PhoneT
  emergency: EmergencyService
  tone?: 'dark' | 'light'
  /** homepage variant: no urgency check, links to the full page */
  compact?: boolean
}

const levelInfo: Record<UrgencyRule['level'], { label: string; rank: number; cls: string }> = {
  notfall: { label: 'Sofort Hilfe holen', rank: 4, cls: 'bg-[#b42318] text-papier' },
  heute: { label: 'Heute anrufen', rank: 3, cls: 'bg-leuchtfeuer text-papier' },
  bald: { label: 'In den nächsten Tagen', rank: 2, cls: 'bg-duene text-tiefsee' },
  termin: { label: 'Beim nächsten Termin', rank: 1, cls: 'bg-marsch-hell text-tiefsee' },
}

const regionOrder: ToothRegionId[] = ['oben-vorne', 'oben-seitlich', 'oben-hinten', 'unten-vorne', 'unten-seitlich', 'unten-hinten', 'zahnfleisch', 'kiefergelenk']

export default function ToothChart({ regions: unsortedRegions, urgencyRules, services, phone, emergency, tone = 'light', compact = false }: Props) {
  const regions = useMemo(() => [...unsortedRegions].sort((a, b) => regionOrder.indexOf(a.id) - regionOrder.indexOf(b.id)), [unsortedRegions])
  const [mirror, setMirror] = useState(true)
  const [region, setRegion] = useState<ToothRegionId | null>(null)
  const [tooth, setTooth] = useState<number | null>(null)
  const [focusFdi, setFocusFdi] = useState<number>(11)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const svgRef = useRef<SVGSVGElement>(null)
  const uid = useId()
  const dark = tone === 'dark'

  const geo = useMemo(() => archGeometry({ mirror }), [mirror])
  const shapeByFdi = useMemo(() => new Map(geo.shapes.map((s) => [s.fdi, s])), [geo])
  const serviceTitle = useMemo(() => new Map(services.map((s) => [s.slug, s.title])), [services])
  const current = regions.find((r) => r.id === region)

  // rows in screen order for arrow-key navigation
  const rows = useMemo(() => {
    const upper = geo.shapes.filter((s) => toothByFdi.get(s.fdi)!.jaw === 'oben').sort((a, b) => a.cx - b.cx)
    const lower = geo.shapes.filter((s) => toothByFdi.get(s.fdi)!.jaw === 'unten').sort((a, b) => a.cx - b.cx)
    return { upper, lower }
  }, [geo])

  const selectTooth = (fdi: number) => {
    const t = toothByFdi.get(fdi)!
    setTooth(fdi)
    setRegion(t.region)
    setFocusFdi(fdi)
  }
  const selectRegion = (id: ToothRegionId) => {
    setRegion(id)
    setTooth(null)
  }

  const focusTooth = (fdi: number) => {
    setFocusFdi(fdi)
    requestAnimationFrame(() => svgRef.current?.querySelector<SVGGElement>(`[data-fdi="${fdi}"]`)?.focus())
  }

  const onKey = (e: KeyboardEvent<SVGGElement>, fdi: number) => {
    const t = toothByFdi.get(fdi)!
    const row = t.jaw === 'oben' ? rows.upper : rows.lower
    const other = t.jaw === 'oben' ? rows.lower : rows.upper
    const i = row.findIndex((s) => s.fdi === fdi)
    const nearest = (list: typeof row) =>
      list.reduce((best, s) => (Math.abs(s.cx - row[i].cx) < Math.abs(best.cx - row[i].cx) ? s : best), list[0])
    let next: number | undefined
    if (e.key === 'ArrowRight') next = row[Math.min(row.length - 1, i + 1)].fdi
    else if (e.key === 'ArrowLeft') next = row[Math.max(0, i - 1)].fdi
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') next = nearest(other).fdi
    else if (e.key === 'Home') next = row[0].fdi
    else if (e.key === 'End') next = row[row.length - 1].fdi
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      selectTooth(fdi)
      return
    }
    if (next !== undefined) {
      e.preventDefault()
      focusTooth(next)
    }
  }

  // urgency: the most urgent checked symptom wins
  const verdict = useMemo(() => {
    const checked = urgencyRules.filter((r) => symptoms.includes(r.id))
    return checked.sort((a, b) => levelInfo[b.level].rank - levelInfo[a.level].rank)[0]
  }, [symptoms, urgencyRules])

  const announce = current
    ? `${tooth ? toothByFdi.get(tooth)!.label + '. ' : ''}Bereich ${current.label} gewählt – ${current.causes.length} mögliche Ursachen.`
    : ''

  // ---- colours (SVG presentation, token-based)
  const c = dark
    ? { tooth: 'rgba(255,255,255,0.06)', stroke: '#ece5d5', region: 'rgba(236,229,213,0.28)', sel: '#ece5d5', selStroke: '#ffffff', detail: 'rgba(236,229,213,0.45)', gum: 'rgba(236,229,213,0.55)', label: 'rgba(255,255,255,0.75)' }
    : { tooth: '#ffffff', stroke: '#1d3a5f', region: '#ece5d5', sel: '#1d3a5f', selStroke: '#152235', detail: 'rgba(29,58,95,0.35)', gum: '#941a15', label: '#55626e' }

  const sideLabel = (side: 'rechts' | 'links') => `Ihre ${side === 'rechts' ? 'rechte' : 'linke'} Seite`
  const leftSide = mirror ? 'links' : 'rechts'
  const rightSide = mirror ? 'rechts' : 'links'

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-12">
      <div>
        {/* view switch */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Ansicht" className={cn('inline-flex rounded-full p-1', dark ? 'bg-papier/10' : 'bg-nebel')}>
            {[
              { v: true, l: 'Wie im Spiegel' },
              { v: false, l: 'Wie beim Zahnarzt' },
            ].map((o) => (
              <button
                key={o.l}
                type="button"
                role="radio"
                aria-checked={mirror === o.v}
                onClick={() => setMirror(o.v)}
                className={cn(
                  'h-10 rounded-full px-4 text-sm font-semibold transition-colors duration-150',
                  mirror === o.v
                    ? dark
                      ? 'bg-papier text-kittel'
                      : 'bg-papier text-kittel shadow-sm'
                    : dark
                      ? 'text-papier/85 hover:text-papier'
                      : 'text-watt hover:text-tiefsee',
                )}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>

        <svg
          ref={svgRef}
          viewBox={`-18 -6 ${geo.width + 36} ${geo.height + 12}`}
          className="mx-auto mt-4 block w-full max-w-[26rem] touch-manipulation select-none"
          role="group"
          aria-label="Zahnschema – Ober- und Unterkiefer von oben gesehen. Mit den Pfeiltasten zwischen den Zähnen wechseln, mit Eingabe auswählen."
        >
          {/* side and jaw labels */}
          <text x={8} y={geo.height / 2 - 34} fill={c.label} fontSize="13" textAnchor="start" aria-hidden="true">
            {sideLabel(leftSide)}
          </text>
          <text x={geo.width - 8} y={geo.height / 2 - 34} fill={c.label} fontSize="13" textAnchor="end" aria-hidden="true">
            {sideLabel(rightSide)}
          </text>
          <text x={geo.width / 2} y={geo.height / 2 - 52} fill={c.label} fontSize="14" textAnchor="middle" aria-hidden="true">
            Oberkiefer
          </text>
          <text x={geo.width / 2} y={geo.height / 2 + 62} fill={c.label} fontSize="14" textAnchor="middle" aria-hidden="true">
            Unterkiefer
          </text>

          {/* gums */}
          {geo.gums.map((g) => (
            <g
              key={g.jaw}
              role="button"
              tabIndex={0}
              aria-label={`Zahnfleisch im ${g.jaw === 'oben' ? 'Oberkiefer' : 'Unterkiefer'}`}
              aria-pressed={region === 'zahnfleisch'}
              onClick={() => selectRegion('zahnfleisch')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), selectRegion('zahnfleisch'))}
              className="group cursor-pointer outline-none"
            >
              <path d={g.d} fill="none" stroke="transparent" strokeWidth={18} />
              <path
                d={g.d}
                fill="none"
                stroke={c.gum}
                strokeWidth={region === 'zahnfleisch' ? 6 : 3}
                strokeLinecap="round"
                className="transition-[stroke-width] duration-150 group-hover:[stroke-width:5] group-focus-visible:[stroke-dasharray:6_5]"
              />
            </g>
          ))}

          {/* jaw joints */}
          {geo.joints.map((j) => (
            <g
              key={j.side}
              role="button"
              tabIndex={0}
              aria-label={`Gelenk: Kiefergelenk, ${sideLabel(j.side)}`}
              aria-pressed={region === 'kiefergelenk'}
              onClick={() => selectRegion('kiefergelenk')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), selectRegion('kiefergelenk'))}
              className="group cursor-pointer outline-none"
            >
              <circle cx={j.cx} cy={j.cy} r={22} fill="transparent" />
              <circle
                cx={j.cx}
                cy={j.cy}
                r={region === 'kiefergelenk' ? 13 : 10}
                fill={region === 'kiefergelenk' ? c.sel : 'transparent'}
                stroke={c.stroke}
                strokeWidth={2.5}
                className="group-focus-visible:[stroke-width:5]"
              />
              <text x={j.cx} y={j.cy + 34} fill={c.label} fontSize="12" textAnchor="middle" aria-hidden="true">
                Gelenk
              </text>
            </g>
          ))}

          {/* teeth */}
          {teeth.map((t) => {
            const s = shapeByFdi.get(t.fdi)!
            const inRegion = region === t.region
            const selected = tooth === t.fdi
            return (
              <g
                key={t.fdi}
                data-fdi={t.fdi}
                role="button"
                tabIndex={focusFdi === t.fdi ? 0 : -1}
                aria-label={t.label}
                aria-pressed={selected}
                onClick={() => selectTooth(t.fdi)}
                onKeyDown={(e) => onKey(e, t.fdi)}
                onFocus={() => setFocusFdi(t.fdi)}
                transform={`translate(${s.cx.toFixed(1)} ${s.cy.toFixed(1)}) rotate(${s.angle.toFixed(1)})`}
                className="group cursor-pointer outline-none"
              >
                <path
                  d={toothOutline(s.position, s.rx, s.ry)}
                  fill={selected ? c.sel : inRegion ? c.region : c.tooth}
                  stroke={selected ? c.selStroke : c.stroke}
                  strokeWidth={selected ? 3 : inRegion ? 2.4 : 1.6}
                  strokeLinejoin="round"
                  className="transition-[fill,stroke-width] duration-150 group-hover:[stroke-width:3] group-focus-visible:[stroke-width:4]"
                />
                <path
                  d={toothDetail(s.position, s.rx, s.ry)}
                  fill="none"
                  stroke={selected ? (dark ? '#3d4852' : '#ffffff') : c.detail}
                  strokeWidth={1.3}
                  strokeLinecap="round"
                  pointerEvents="none"
                />
                {/* focus ring */}
                <path
                  d={toothOutline(s.position, s.rx + 5, s.ry + 5)}
                  fill="none"
                  stroke={dark ? '#ece5d5' : '#1d3a5f'}
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  className="opacity-0 group-focus-visible:opacity-100"
                  pointerEvents="none"
                />
              </g>
            )
          })}
        </svg>

        {tooth && (
          <p className={cn('mt-2 text-center text-sm', dark ? 'text-papier/80' : 'text-watt')}>
            Gewählt: Zahn {tooth} – {toothByFdi.get(tooth)!.name}
          </p>
        )}

        {/* non-graphical alternative */}
        <fieldset className="mt-6">
          <legend className={cn('text-sm font-semibold', dark ? 'text-papier' : 'text-tiefsee')}>
            Oder Bereich aus der Liste wählen
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {regions.map((r) => {
              const id = `${uid}-${r.id}`
              const checked = region === r.id
              return (
                <span key={r.id}>
                  <input
                    type="radio"
                    id={id}
                    name={`${uid}-region`}
                    className="peer sr-only"
                    checked={checked}
                    onChange={() => selectRegion(r.id)}
                  />
                  <label
                    htmlFor={id}
                    className={cn(
                      'inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-colors duration-150',
                      'peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2',
                      dark
                        ? checked
                          ? 'border-papier bg-papier text-kittel peer-focus-visible:outline-duene'
                          : 'border-papier/35 text-papier hover:border-papier peer-focus-visible:outline-duene'
                        : checked
                          ? 'border-kittel bg-kittel text-papier peer-focus-visible:outline-kittel'
                          : 'border-kittel/30 text-kittel hover:border-kittel peer-focus-visible:outline-kittel',
                    )}
                  >
                    {r.label}
                  </label>
                </span>
              )
            })}
          </div>
        </fieldset>
      </div>

      {/* result panel */}
      <div
        className={cn(
          'flex flex-col rounded-2xl p-6 sm:p-8',
          dark ? 'bg-papier text-tiefsee' : 'border border-linie bg-papier shadow-[0_24px_60px_-40px_rgba(21,34,53,0.45)]',
        )}
      >
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
        {!current ? (
          <div className="flex flex-1 flex-col justify-center gap-3">
            <p className="font-display text-xl font-semibold">Wo spüren Sie die Beschwerden?</p>
            <p className="text-watt">
              Tippen Sie auf einen Zahn, auf das Zahnfleisch (rote Linie) oder auf eines der Kiefergelenke. Sie sehen dann
              häufige Ursachen und wie es weitergeht.
            </p>
            <p className="flex items-start gap-2 text-sm text-watt">
              <Info className="mt-0.5 size-4 shrink-0 text-kittel" aria-hidden="true" />
              Die Ansicht „Wie im Spiegel“ zeigt Ihre rechte Seite rechts – so, als würden Sie in den Spiegel schauen.
            </p>
          </div>
        ) : (
          <div>
            <h3 className="text-xl">{current.label}</h3>
            <p className="mt-1 text-sm text-watt">{current.where}</p>
            <h4 className="mt-6 font-sans text-sm font-semibold text-tiefsee">Häufige Ursachen</h4>
            <ul className="mt-2 divide-y divide-linie border-y border-linie">
              {current.causes.map((cause) => (
                <li key={cause.title} className="py-3">
                  <p className="font-semibold text-tiefsee">{cause.title}</p>
                  <p className="text-sm text-watt">{cause.text}</p>
                  {cause.serviceSlug && serviceTitle.get(cause.serviceSlug) && (
                    <a href={`/leistungen/${cause.serviceSlug}`} className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-kittel">
                      Mehr zu {serviceTitle.get(cause.serviceSlug)}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
            {current.hint && <p className="mt-4 rounded-lg bg-leuchtfeuer-hell p-3 text-sm text-tiefsee">{current.hint}</p>}

            {!compact && (
              <fieldset className="mt-8">
                <legend className="font-display text-lg font-semibold">Wie dringend ist es?</legend>
                <p className="mt-1 text-sm text-watt">Kreuzen Sie an, was zutrifft.</p>
                <div className="mt-3 flex flex-col gap-2">
                  {urgencyRules.map((r) => {
                    const id = `${uid}-sym-${r.id}`
                    return (
                      <label key={r.id} htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-nebel">
                        <input
                          id={id}
                          type="checkbox"
                          className="mt-1 size-5 shrink-0 accent-kittel"
                          checked={symptoms.includes(r.id)}
                          onChange={(e) =>
                            setSymptoms((prev) => (e.target.checked ? [...prev, r.id] : prev.filter((x) => x !== r.id)))
                          }
                        />
                        <span className="text-sm">{r.symptom}</span>
                      </label>
                    )
                  })}
                </div>
                <div aria-live="polite" className="mt-4">
                  {verdict && (
                    <div className="rounded-xl border border-linie p-4">
                      <span className={cn('inline-flex rounded-full px-3 py-1 text-sm font-semibold', levelInfo[verdict.level].cls)}>
                        {levelInfo[verdict.level].label}
                      </span>
                      <p className="mt-2 text-tiefsee">{verdict.advice}</p>
                      {(verdict.level === 'notfall' || verdict.level === 'heute') && (
                        <p className="mt-2 text-sm text-watt">
                          Außerhalb der Sprechzeiten: {emergency.title},{' '}
                          <a href={`tel:${emergency.phone.e164}`} className="font-semibold text-leuchtfeuer">
                            {emergency.phone.display}
                          </a>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </fieldset>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href="/termin?anliegen=schmerzen"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-kittel px-5 font-semibold text-papier no-underline hover:bg-kittel-hell"
              >
                <CalendarCheck className="size-5" aria-hidden="true" />
                Termin wegen Beschwerden
              </a>
              <a
                href={`tel:${phone.e164}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-kittel/30 px-5 font-semibold text-kittel no-underline hover:bg-nebel"
              >
                <Phone className="size-5" aria-hidden="true" />
                {phone.display}
              </a>
            </div>
            {compact && (
              <a href="/ratgeber/zahnschema" className="mt-4 inline-block text-sm font-semibold text-kittel">
                Mit Dringlichkeits-Check im ausführlichen Zahnschema
              </a>
            )}
          </div>
        )}
        <p className="mt-6 text-xs text-watt">
          Orientierungshilfe, keine Diagnose. Ihre Auswahl bleibt in Ihrem Browser und wird nicht übertragen.
        </p>
      </div>
    </div>
  )
}
