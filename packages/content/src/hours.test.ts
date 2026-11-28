import { describe, expect, test } from 'bun:test'
import { compactHours, openState, upcomingExceptions, weekRows } from './hours'
import { publicHolidaysSH } from './holidays'
import { percentFor, periodFor } from './festzuschuss'
import { hours, festzuschussSettings } from './seed/site'
import type { OpeningHours } from './types'

// Helper: a Date for a wall-clock time in Berlin (CET = UTC+1 in winter, CEST = UTC+2 in summer)
const berlin = (iso: string, offset = '+01:00') => new Date(`${iso}${offset}`)

describe('openState', () => {
  test('open on a Monday morning', () => {
    const s = openState(hours, berlin('2026-11-30T09:15:00'))
    expect(s.kind).toBe('open')
    if (s.kind === 'open') {
      expect(s.closesAt).toBe('20:00')
      expect(s.label).toBe('Jetzt geöffnet – bis 20:00 Uhr')
    }
  })

  test('Friday closes at 15:00 and reopens Monday', () => {
    const open = openState(hours, berlin('2026-12-04T14:45:00'))
    expect(open.kind).toBe('open')
    if (open.kind === 'open') expect(open.closesSoon).toBe(true)

    const closed = openState(hours, berlin('2026-12-04T15:00:00'))
    expect(closed.kind).toBe('closed')
    if (closed.kind === 'closed') {
      expect(closed.nextOpen?.dayLabel).toBe('Montag')
      expect(closed.nextOpen?.time).toBe('8:00')
    }
  })

  test('before opening shows "heute"', () => {
    const s = openState(hours, berlin('2026-12-01T07:30:00'))
    expect(s.kind).toBe('closed')
    if (s.kind === 'closed') expect(s.label).toBe('Geschlossen – öffnet heute um 8:00 Uhr')
  })

  test('after closing on a weekday shows "morgen"', () => {
    const s = openState(hours, berlin('2026-12-01T21:00:00'))
    if (s.kind === 'closed') expect(s.nextOpen?.dayLabel).toBe('morgen')
  })

  test('uses Berlin time even across the DST change (summer, UTC+2)', () => {
    // 19:30 in Berlin on a Wednesday in July = 17:30 UTC
    const s = openState(hours, new Date('2026-07-15T17:30:00Z'))
    expect(s.kind).toBe('open')
  })

  test('public holiday is closed (Reformationstag 31.10. in Schleswig-Holstein)', () => {
    // 2028-10-31 is a Tuesday
    const s = openState(hours, berlin('2028-10-31T10:00:00'))
    expect(s.kind).toBe('closed')
    if (s.kind === 'closed') expect(s.reason).toBe('Reformationstag')
  })

  test('custom closure from the CMS wins', () => {
    const h: OpeningHours = { ...hours, exceptions: [{ from: '2026-12-28', to: '2026-12-30', label: 'Praxisurlaub', closed: true }] }
    const s = openState(h, berlin('2026-12-29T10:00:00'))
    expect(s.kind).toBe('closed')
    if (s.kind === 'closed') {
      expect(s.reason).toBe('Praxisurlaub')
      expect(s.nextOpen?.iso).toBe('2026-12-31')
    }
  })
})

describe('tables', () => {
  test('compact grouping', () => {
    expect(compactHours(hours)).toEqual([
      { days: 'Mo–Do', label: '8:00–20:00 Uhr' },
      { days: 'Fr', label: '8:00–15:00 Uhr' },
    ])
  })
  test('week rows start on Monday', () => {
    const rows = weekRows(hours)
    expect(rows[0].name).toBe('Montag')
    expect(rows[6].label).toBe('geschlossen')
  })
  test('upcoming exceptions include holidays on working days only', () => {
    const list = upcomingExceptions(hours, berlin('2026-12-20T10:00:00'), 14)
    // 25.12.2026 is a Friday; 26.12. is a Saturday (closed anyway, not listed); 1.1.2027 is a Friday
    expect(list.map((e) => e.label)).toEqual(['1. Weihnachtstag', 'Neujahr'])
  })
})

describe('holidays', () => {
  test('Easter-dependent holidays 2027', () => {
    const names = Object.fromEntries(publicHolidaysSH(2027).map((h) => [h.name, h.date]))
    expect(names['Karfreitag']).toBe('2027-03-26')
    expect(names['Ostermontag']).toBe('2027-03-29')
    expect(names['Christi Himmelfahrt']).toBe('2027-05-06')
    expect(names['Pfingstmontag']).toBe('2027-05-17')
  })
})

describe('festzuschuss', () => {
  test('period switch on 1 January 2027', () => {
    expect(periodFor(festzuschussSettings, '2026-12-31')?.base).toBe(60)
    expect(periodFor(festzuschussSettings, '2027-01-01')?.base).toBe(50)
  })
  test('bonus levels', () => {
    const p2027 = periodFor(festzuschussSettings, '2027-03-01')!
    expect(percentFor(p2027, 'none')).toBe(50)
    expect(percentFor(p2027, 'five')).toBe(60)
    expect(percentFor(p2027, 'ten')).toBe(65)
    expect(percentFor(p2027, 'ten', true)).toBe(100)
  })
})
