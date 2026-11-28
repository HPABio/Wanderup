/**
 * Opening-hours logic, computed in Europe/Berlin regardless of the visitor's time zone.
 * Pure functions: used on the server (SSR fallback text) and in the browser (live status island).
 */
import { holidayOn } from './holidays'
import type { DayHours, HoursException, OpeningHours, Weekday } from './types'

export const TIME_ZONE = 'Europe/Berlin'

export const weekdayNames = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'] as const
export const weekdayShort = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'] as const

/** wall-clock parts of `date` in Europe/Berlin */
export function berlinParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const weekdayMap: Record<string, Weekday> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
  const hour = Number(get('hour')) % 24
  return {
    isoDate: `${get('year')}-${get('month')}-${get('day')}`,
    weekday: weekdayMap[get('weekday')] ?? 0,
    minutes: hour * 60 + Number(get('minute')),
  }
}

export const toMinutes = (hhmm?: string) => {
  if (!hhmm) return NaN
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

export const formatTime = (hhmm?: string) => (hhmm ? hhmm.replace(/^0/, '') : '')

/** "8:00–20:00 Uhr" style label for one day */
export function dayLabel(d: DayHours | undefined): string {
  if (!d || !d.open || !d.from || !d.to) return 'geschlossen'
  const first = `${formatTime(d.from)}–${formatTime(d.to)}`
  const second = d.from2 && d.to2 ? `, ${formatTime(d.from2)}–${formatTime(d.to2)}` : ''
  return `${first}${second} Uhr`
}

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function weekdayOf(iso: string): Weekday {
  return new Date(`${iso}T12:00:00Z`).getUTCDay() as Weekday
}

/**
 * Exception for a date: CMS-maintained closures first, then public holidays in Schleswig-Holstein
 * (unless `closedOnPublicHolidays` is explicitly false).
 */
export function exceptionFor(hours: OpeningHours, iso: string): HoursException | undefined {
  const custom = hours.exceptions.find((e) => e.from <= iso && iso <= e.to)
  if (custom) return custom
  if (hours.closedOnPublicHolidays === false) return undefined
  const h = holidayOn(iso)
  return h ? { from: iso, to: iso, label: h.name, closed: true } : undefined
}

/** effective time blocks (minutes) for a calendar date, honouring exceptions */
export function blocksFor(hours: OpeningHours, iso: string): { from: number; to: number }[] {
  const ex = exceptionFor(hours, iso)
  if (ex) {
    if (ex.closed || !ex.opens || !ex.closes) return []
    return [{ from: toMinutes(ex.opens), to: toMinutes(ex.closes) }]
  }
  const day = hours.weekly.find((d) => d.day === weekdayOf(iso))
  if (!day || !day.open || !day.from || !day.to) return []
  const blocks = [{ from: toMinutes(day.from), to: toMinutes(day.to) }]
  if (day.from2 && day.to2) blocks.push({ from: toMinutes(day.from2), to: toMinutes(day.to2) })
  return blocks
}

const fmt = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`

export type OpenState =
  | { kind: 'open'; closesAt: string; closesSoon: boolean; label: string }
  | { kind: 'closed'; reason?: string; nextOpen?: { dayLabel: string; time: string; iso: string }; label: string }

/**
 * Current open/closed state with a human label in German, e.g.
 * "Jetzt geöffnet – bis 20:00 Uhr" / "Geschlossen – öffnet Montag um 8:00 Uhr".
 */
export function openState(hours: OpeningHours, now: Date = new Date()): OpenState {
  const { isoDate, minutes } = berlinParts(now)
  const today = blocksFor(hours, isoDate)
  const current = today.find((b) => b.from <= minutes && minutes < b.to)
  if (current) {
    const closesAt = fmt(current.to)
    return {
      kind: 'open',
      closesAt,
      closesSoon: current.to - minutes <= 30,
      label: `Jetzt geöffnet – bis ${closesAt} Uhr`,
    }
  }
  const reason = exceptionFor(hours, isoDate)?.label
  // look ahead up to 21 days for the next opening
  for (let i = 0; i < 21; i++) {
    const iso = addDays(isoDate, i)
    const blocks = blocksFor(hours, iso).filter((b) => (i === 0 ? b.from > minutes : true))
    if (blocks.length) {
      const time = fmt(blocks[0].from)
      const dl = i === 0 ? 'heute' : i === 1 ? 'morgen' : weekdayNames[weekdayOf(iso)]
      return {
        kind: 'closed',
        reason,
        nextOpen: { dayLabel: dl, time, iso },
        label: `Geschlossen – öffnet ${dl} um ${time} Uhr`,
      }
    }
  }
  return { kind: 'closed', reason, label: 'Geschlossen' }
}

/** Monday-first list of days for tables */
export function weekRows(hours: OpeningHours) {
  const order: Weekday[] = [1, 2, 3, 4, 5, 6, 0]
  return order.map((day) => {
    const d = hours.weekly.find((w) => w.day === day)
    return { day, name: weekdayNames[day], short: weekdayShort[day], label: dayLabel(d), open: !!d?.open, note: d?.note }
  })
}

/**
 * Compact grouping for small spaces: "Mo–Do 8:00–20:00 Uhr", "Fr 8:00–15:00 Uhr".
 */
export function compactHours(hours: OpeningHours): { days: string; label: string }[] {
  const rows = weekRows(hours).filter((r) => r.open)
  const groups: { days: Weekday[]; label: string }[] = []
  for (const r of rows) {
    const last = groups.at(-1)
    const prevDay = last?.days.at(-1)
    const consecutive = prevDay !== undefined && (prevDay + 1) % 7 === r.day
    if (last && last.label === r.label && consecutive) last.days.push(r.day)
    else groups.push({ days: [r.day], label: r.label })
  }
  return groups.map((g) => ({
    days: g.days.length > 1 ? `${weekdayShort[g.days[0]]}–${weekdayShort[g.days.at(-1)!]}` : weekdayShort[g.days[0]],
    label: g.label,
  }))
}

/** Upcoming exceptions (CMS closures + public holidays on working days) within `days` days */
export function upcomingExceptions(hours: OpeningHours, now: Date = new Date(), days = 45) {
  const { isoDate } = berlinParts(now)
  const until = addDays(isoDate, days)
  const custom = hours.exceptions.filter((e) => e.to >= isoDate && e.from <= until)
  const holidays: HoursException[] = []
  if (hours.closedOnPublicHolidays !== false) {
    for (let i = 0; i <= days; i++) {
      const iso = addDays(isoDate, i)
      const h = holidayOn(iso)
      const weekday = hours.weekly.find((d) => d.day === weekdayOf(iso))
      if (h && weekday?.open && !custom.some((c) => c.from <= iso && iso <= c.to)) {
        holidays.push({ from: iso, to: iso, label: h.name, closed: true })
      }
    }
  }
  return [...custom, ...holidays].sort((a, b) => a.from.localeCompare(b.from))
}

export const formatIsoDate = (iso: string, withWeekday = false) =>
  new Intl.DateTimeFormat('de-DE', {
    weekday: withWeekday ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T12:00:00Z`))

/** schema.org openingHoursSpecification */
export function toSchemaOrg(hours: OpeningHours) {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return hours.weekly
    .filter((d) => d.open && d.from && d.to)
    .flatMap((d) => {
      const spec = [{ '@type': 'OpeningHoursSpecification', dayOfWeek: names[d.day], opens: d.from, closes: d.to }]
      if (d.from2 && d.to2) spec.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: names[d.day], opens: d.from2, closes: d.to2 })
      return spec
    })
}
