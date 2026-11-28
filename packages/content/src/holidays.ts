/**
 * Public holidays in Schleswig-Holstein (the practice is closed; the dental emergency service is on duty).
 */
export interface Holiday {
  date: string // YYYY-MM-DD
  name: string
}

/** Easter Sunday (Gregorian), anonymous Gauss/Meeus algorithm */
function easterSunday(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(Date.UTC(year, month - 1, day, 12))
}

const iso = (d: Date) => d.toISOString().slice(0, 10)
const plus = (d: Date, days: number) => new Date(d.getTime() + days * 86_400_000)

const cache = new Map<number, Holiday[]>()

export function publicHolidaysSH(year: number): Holiday[] {
  const hit = cache.get(year)
  if (hit) return hit
  const easter = easterSunday(year)
  const list: Holiday[] = [
    { date: `${year}-01-01`, name: 'Neujahr' },
    { date: iso(plus(easter, -2)), name: 'Karfreitag' },
    { date: iso(plus(easter, 1)), name: 'Ostermontag' },
    { date: `${year}-05-01`, name: 'Tag der Arbeit' },
    { date: iso(plus(easter, 39)), name: 'Christi Himmelfahrt' },
    { date: iso(plus(easter, 50)), name: 'Pfingstmontag' },
    { date: `${year}-10-03`, name: 'Tag der Deutschen Einheit' },
    { date: `${year}-10-31`, name: 'Reformationstag' },
    { date: `${year}-12-25`, name: '1. Weihnachtstag' },
    { date: `${year}-12-26`, name: '2. Weihnachtstag' },
  ].sort((x, y) => x.date.localeCompare(y.date))
  cache.set(year, list)
  return list
}

export function holidayOn(isoDate: string): Holiday | undefined {
  return publicHolidaysSH(Number(isoDate.slice(0, 4))).find((h) => h.date === isoDate)
}
