/**
 * Putzuhr für Kinder: 2 minutes, 4 × 30 seconds, one quadrant at a time.
 * Calm by design: no bouncing, just clear state changes; announcements at each quadrant change.
 */
import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const TOTAL = 120
const parts = [
  { label: 'Oben rechts', path: 'M150 40 A110 110 0 0 1 260 150 L150 150 Z' },
  { label: 'Oben links', path: 'M40 150 A110 110 0 0 1 150 40 L150 150 Z' },
  { label: 'Unten links', path: 'M150 260 A110 110 0 0 1 40 150 L150 150 Z' },
  { label: 'Unten rechts', path: 'M260 150 A110 110 0 0 1 150 260 L150 150 Z' },
]

export default function BrushTimer() {
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [announce, setAnnounce] = useState('')
  const last = useRef(-1)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setElapsed((e) => Math.min(TOTAL, e + 1)), 1000)
    return () => window.clearInterval(id)
  }, [running])

  const quadrant = Math.min(3, Math.floor(elapsed / 30))
  const finished = elapsed >= TOTAL
  useEffect(() => {
    if (finished) {
      setRunning(false)
      setAnnounce('Geschafft! Zwei Minuten geputzt.')
    } else if (running && quadrant !== last.current) {
      last.current = quadrant
      setAnnounce(`Jetzt: ${parts[quadrant].label}`)
    }
  }, [quadrant, finished, running])

  const left = TOTAL - elapsed
  const mm = Math.floor(left / 60)
  const ss = String(left % 60).padStart(2, '0')
  const r = 128
  const circ = 2 * Math.PI * r

  return (
    <div className="grid items-center gap-10 md:grid-cols-[minmax(0,20rem)_1fr]">
      <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-80" role="img" aria-label={finished ? 'Fertig' : `Aktueller Bereich: ${parts[quadrant].label}`}>
        <circle cx={150} cy={150} r={r} fill="none" stroke="#f0f3f5" strokeWidth={14} />
        <circle
          cx={150}
          cy={150}
          r={r}
          fill="none"
          stroke="#1d3a5f"
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - elapsed / TOTAL)}
          transform="rotate(-90 150 150)"
          className="transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none"
        />
        {parts.map((p, i) => (
          <path
            key={p.label}
            d={p.path}
            fill={finished ? '#e3f1e9' : i === quadrant && (running || elapsed > 0) ? '#ece5d5' : i < quadrant ? '#e3f1e9' : '#ffffff'}
            stroke="#1d3a5f"
            strokeWidth={2}
          />
        ))}
        <circle cx={150} cy={150} r={46} fill="#ffffff" stroke="#1d3a5f" strokeWidth={2} />
        {/* friendly face */}
        <circle cx={136} cy={142} r={4} fill="#152235" />
        <circle cx={164} cy={142} r={4} fill="#152235" />
        <path d="M134 160 Q150 174 166 160" fill="none" stroke="#941a15" strokeWidth={3} strokeLinecap="round" />
      </svg>

      <div>
        <p className="font-display text-[4rem] font-semibold leading-none text-kittel tabular" aria-hidden="true">
          {mm}:{ss}
        </p>
        <p className="mt-3 text-xl font-semibold">{finished ? 'Geschafft – super geputzt!' : elapsed === 0 && !running ? 'Bereit?' : `Jetzt: ${parts[quadrant].label}`}</p>
        <p className="mt-1 text-watt">{finished ? 'Jetzt noch ausspucken – nicht ausspülen.' : 'Kleine kreisende Bewegungen, von Rot nach Weiß.'}</p>
        <p className="sr-only" aria-live="assertive">
          {announce}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {!finished && (
            <Button size="lg" onClick={() => setRunning((v) => !v)}>
              {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {running ? 'Pause' : elapsed > 0 ? 'Weiter' : 'Los geht’s'}
            </Button>
          )}
          <Button
            size="lg"
            variant="outline"
            onClick={() => {
              setRunning(false)
              setElapsed(0)
              last.current = -1
              setAnnounce('')
            }}
          >
            <RotateCcw aria-hidden="true" />
            Von vorn
          </Button>
        </div>
        <ol className="mt-8 grid grid-cols-2 gap-2 text-sm">
          {parts.map((p, i) => (
            <li key={p.label} className={cn('rounded-lg px-3 py-2', i < quadrant || finished ? 'bg-marsch-hell' : i === quadrant && elapsed > 0 ? 'bg-duene font-semibold' : 'bg-nebel')}>
              {i + 1}. {p.label}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
