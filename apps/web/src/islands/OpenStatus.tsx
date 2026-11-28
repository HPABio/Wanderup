/**
 * Live "Jetzt geöffnet / Geschlossen" status, computed in the browser in Europe/Berlin time.
 * The server renders the same component with its own clock, so the status is correct without JS too.
 */
import { useEffect, useRef, useState } from 'react'
import { openState, type OpenState } from '@wanderup/content/hours'
import type { EmergencyService, OpeningHours } from '@wanderup/content/types'
import { cn } from '@/lib/utils'

interface Props {
  hours: OpeningHours
  emergency?: EmergencyService
  /** "strip": one line for the header; "panel": with next opening and emergency hint */
  variant?: 'strip' | 'panel'
  className?: string
}

export default function OpenStatus({ hours, emergency, variant = 'strip', className }: Props) {
  const [state, setState] = useState<OpenState>(() => openState(hours))
  const [announce, setAnnounce] = useState('')
  const previous = useRef(state.kind)

  useEffect(() => {
    const tick = () => {
      const next = openState(hours)
      setState(next)
      if (next.kind !== previous.current) {
        previous.current = next.kind
        setAnnounce(next.label)
      }
    }
    tick()
    const id = window.setInterval(tick, 60_000)
    return () => window.clearInterval(id)
  }, [hours])

  const open = state.kind === 'open'
  const soon = state.kind === 'open' && state.closesSoon

  const dot = (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex size-2.5 shrink-0 rounded-full',
        open ? (soon ? 'bg-leuchtfeuer' : 'bg-marsch') : 'bg-watt/70',
      )}
    />
  )

  if (variant === 'strip') {
    return (
      <span className={cn('inline-flex items-center gap-2', className)}>
        {dot}
        <span>
          {state.label}
          {state.kind === 'closed' && state.reason ? ` (${state.reason})` : ''}
        </span>
        <span className="sr-only" aria-live="polite">
          {announce}
        </span>
      </span>
    )
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <p className="flex items-center gap-2.5 font-semibold text-tiefsee">
        {dot}
        <span>{open ? `Jetzt geöffnet – bis ${state.closesAt} Uhr` : 'Gerade geschlossen'}</span>
      </p>
      {state.kind === 'closed' && (
        <>
          {state.reason && <p className="text-sm text-watt">Heute: {state.reason}</p>}
          {state.nextOpen && (
            <p className="text-sm text-watt">
              Wir sind {state.nextOpen.dayLabel} ab {state.nextOpen.time} Uhr wieder für Sie da.
            </p>
          )}
          {emergency && (
            <div className="rounded-xl border border-leuchtfeuer/30 bg-leuchtfeuer-hell p-4 text-sm">
              <p className="font-semibold text-tiefsee">{emergency.hint}</p>
              <p className="mt-1 text-tiefsee">
                Zahnärztlicher Notdienst:{' '}
                <a href={`tel:${emergency.phone.e164}`} className="font-semibold text-leuchtfeuer underline underline-offset-4">
                  {emergency.phone.display}
                </a>
              </p>
            </div>
          )}
        </>
      )}
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  )
}
