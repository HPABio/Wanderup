/**
 * Tooth chart data and geometry (FDI notation), framework-agnostic.
 *
 * Quadrants (patient's perspective): 1 = oben rechts, 2 = oben links, 3 = unten links, 4 = unten rechts.
 * Position 1–8 counts from the midline backwards (1 = mittlerer Schneidezahn, 8 = Weisheitszahn).
 */
import type { ToothRegionId } from './types'

export type Quadrant = 1 | 2 | 3 | 4
export type Position = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export interface Tooth {
  fdi: number
  quadrant: Quadrant
  position: Position
  jaw: 'oben' | 'unten'
  /** patient's side */
  side: 'rechts' | 'links'
  name: string
  region: ToothRegionId
  /** e.g. "Zahn 36 – unten links, erster großer Backenzahn" */
  label: string
}

export const toothNames: Record<Position, string> = {
  1: 'mittlerer Schneidezahn',
  2: 'seitlicher Schneidezahn',
  3: 'Eckzahn',
  4: 'erster kleiner Backenzahn',
  5: 'zweiter kleiner Backenzahn',
  6: 'erster großer Backenzahn',
  7: 'zweiter großer Backenzahn',
  8: 'Weisheitszahn',
}

export const quadrantLabel: Record<Quadrant, string> = {
  1: 'Oberkiefer rechts',
  2: 'Oberkiefer links',
  3: 'Unterkiefer links',
  4: 'Unterkiefer rechts',
}

function regionOf(jaw: 'oben' | 'unten', position: Position): ToothRegionId {
  const zone = position <= 3 ? 'vorne' : position <= 5 ? 'seitlich' : 'hinten'
  return `${jaw}-${zone}` as ToothRegionId
}

export const teeth: Tooth[] = ([1, 2, 3, 4] as Quadrant[]).flatMap((quadrant) =>
  ([1, 2, 3, 4, 5, 6, 7, 8] as Position[]).map((position) => {
    const jaw = quadrant <= 2 ? 'oben' : 'unten'
    const side = quadrant === 1 || quadrant === 4 ? 'rechts' : 'links'
    const fdi = quadrant * 10 + position
    const name = toothNames[position]
    return {
      fdi,
      quadrant,
      position,
      jaw,
      side,
      name,
      region: regionOf(jaw, position),
      label: `Zahn ${fdi} – ${jaw} ${side}, ${name}`,
    } satisfies Tooth
  }),
)

export const toothByFdi = new Map(teeth.map((t) => [t.fdi, t]))

// ---------------------------------------------------------------------------
// Geometry: occlusal view, upper arch on top (front teeth up), lower arch below.
// ---------------------------------------------------------------------------

/** approximate mesiodistal width / buccolingual depth in mm */
const dims: Record<'oben' | 'unten', Record<Position, [number, number]>> = {
  oben: { 1: [8.6, 7], 2: [6.6, 6.2], 3: [7.6, 8], 4: [7, 9], 5: [6.6, 9], 6: [10.2, 11], 7: [9.2, 10.6], 8: [8.6, 10] },
  unten: { 1: [5.4, 5.8], 2: [5.9, 6.1], 3: [6.9, 7.4], 4: [7, 7.6], 5: [7.2, 8], 6: [11, 10.2], 7: [10.4, 9.8], 8: [10, 9.4] },
}

export interface ToothShape {
  fdi: number
  position: Position
  cx: number
  cy: number
  /** half width (along the arch) / half depth (cheek to tongue) in px */
  rx: number
  ry: number
  /** rotation in degrees so that local +x follows the arch and local +y points to the tongue */
  angle: number
}

export interface ArchGeometry {
  width: number
  height: number
  shapes: ToothShape[]
  /** gum line paths (one per jaw), drawn just outside the teeth */
  gums: { jaw: 'oben' | 'unten'; d: string }[]
  /** jaw joint markers (patient's right / left) */
  joints: { side: 'rechts' | 'links'; cx: number; cy: number }[]
}

/**
 * Compute tooth positions along two elliptical arches.
 * `mirror: true`  = Spiegelansicht: the patient's right side is shown on the right of the screen
 *                   (natural when pointing at your own mouth).
 * `mirror: false` = Behandleransicht: standard dental chart, patient's right on the left.
 */
export function archGeometry({ mirror = true, scale = 3.3 } = {}): ArchGeometry {
  const width = 400
  const height = 520
  const cx = width / 2
  const shapes: ToothShape[] = []
  const gums: ArchGeometry['gums'] = []
  const deg = (r: number) => (r * 180) / Math.PI

  for (const jaw of ['oben', 'unten'] as const) {
    const a = jaw === 'oben' ? 118 : 106 // horizontal semi-axis
    const b = jaw === 'oben' ? 178 : 160 // vertical semi-axis
    const apexY = jaw === 'oben' ? 26 : height - 26
    const dir = jaw === 'oben' ? 1 : -1 // +1: arch opens downwards
    // ellipse centre (the inside of the arch)
    const ey = apexY + dir * b
    const point = (t: number) => ({ x: a * Math.sin(t), y: ey - dir * b * Math.cos(t) })

    // arc-length lookup table along one half of the arch
    const N = 600
    const tMax = Math.PI * 0.62
    const table = [{ t: 0, s: 0 }]
    for (let i = 1; i <= N; i++) {
      const t = (tMax * i) / N
      const p0 = point(table[i - 1].t)
      const p1 = point(t)
      table.push({ t, s: table[i - 1].s + Math.hypot(p1.x - p0.x, p1.y - p0.y) })
    }
    const tAt = (s: number) => {
      const i = table.findIndex((r) => r.s >= s)
      if (i === -1) return tMax
      if (i === 0) return 0
      const r0 = table[i - 1]
      const r1 = table[i]
      return r0.t + ((s - r0.s) / (r1.s - r0.s)) * (r1.t - r0.t)
    }

    const gap = 2.2
    for (const patientRight of [true, false]) {
      const quadrant: Quadrant = jaw === 'oben' ? (patientRight ? 1 : 2) : patientRight ? 4 : 3
      const sx = (patientRight ? 1 : -1) * (mirror ? 1 : -1) // screen direction of this half
      let s = gap / 2
      for (const position of [1, 2, 3, 4, 5, 6, 7, 8] as Position[]) {
        const [w, d] = dims[jaw][position]
        const rx = (w * scale) / 2
        const ry = (d * scale) / 2
        const t = tAt(s + rx)
        const p = point(t)
        // screen-space point and tangent (direction of increasing t, i.e. towards the back)
        const px = cx + sx * p.x
        const py = p.y
        const tx = sx * a * Math.cos(t)
        const ty = dir * b * Math.sin(t)
        const tl = Math.hypot(tx, ty)
        // inward normal = direction to the arch centre
        let nx = -ty / tl
        let ny = tx / tl
        if ((cx - px) * nx + (ey - py) * ny < 0) {
          nx = -nx
          ny = -ny
        }
        const inset = ry - 3
        // local frame: +x along the arch, +y towards the tongue (normal)
        const angle = deg(Math.atan2(ny, nx)) - 90
        shapes.push({
          fdi: quadrant * 10 + position,
          position,
          cx: px + nx * inset,
          cy: py + ny * inset,
          rx: rx - 0.6,
          ry,
          angle,
        })
        s += w * scale + gap
      }
    }

    // gum line just outside the teeth (cheek side)
    const k = 7
    const tEnd = tAt(table.at(-1)!.s * 0.985)
    const steps = 56
    const pts: string[] = []
    for (let i = -steps; i <= steps; i++) {
      const t = (tEnd * Math.abs(i)) / steps
      const x = (a + k) * Math.sin(t) * (i < 0 ? -1 : 1)
      const y = ey - dir * (b + k) * Math.cos(t)
      pts.push(`${(cx + x).toFixed(1)} ${y.toFixed(1)}`)
    }
    gums.push({ jaw, d: `M ${pts.join(' L ')}` })
  }

  const jointY = height / 2
  const joints: ArchGeometry['joints'] = [
    { side: 'rechts', cx: cx + (mirror ? 1 : -1) * 170, cy: jointY },
    { side: 'links', cx: cx + (mirror ? -1 : 1) * 170, cy: jointY },
  ]
  return { width, height, shapes, gums, joints }
}

/**
 * Occlusal outline of a tooth in local coordinates (x along the arch, +y towards the tongue),
 * drawn as a superellipse whose squareness depends on the tooth type.
 */
export function toothOutline(position: Position, rx: number, ry: number): string {
  const n = position <= 2 ? 2.7 : position === 3 ? 2.1 : position <= 5 ? 2.5 : 3.2
  const steps = 40
  const pts: string[] = []
  for (let i = 0; i < steps; i++) {
    const th = (i / steps) * Math.PI * 2
    const c = Math.cos(th)
    const s = Math.sin(th)
    let x = rx * Math.sign(c) * Math.abs(c) ** (2 / n)
    const y = ry * Math.sign(s) * Math.abs(s) ** (2 / n)
    // front teeth taper towards the tongue side
    if (position <= 3 && y > 0) x *= 1 - 0.3 * (y / ry)
    pts.push(`${x.toFixed(2)} ${y.toFixed(2)}`)
  }
  return `M ${pts.join(' L ')} Z`
}

/** subtle edge/fissure detail inside a tooth (local coordinates) */
export function toothDetail(position: Position, rx: number, ry: number): string {
  const f = (n: number) => n.toFixed(1)
  if (position <= 2) return `M ${f(-rx * 0.55)} ${f(-ry * 0.3)} L ${f(rx * 0.55)} ${f(-ry * 0.3)}`
  if (position === 3) return `M 0 ${f(-ry * 0.5)} L 0 ${f(ry * 0.15)}`
  if (position <= 5) return `M ${f(-rx * 0.5)} 0 Q 0 ${f(ry * 0.22)} ${f(rx * 0.5)} 0`
  const x = rx * 0.42
  const y = ry * 0.45
  return `M ${f(-x)} ${f(-y)} Q ${f(-x * 0.55)} 0 ${f(-x)} ${f(y)} M ${f(x)} ${f(-y)} Q ${f(x * 0.55)} 0 ${f(x)} ${f(y)} M ${f(-x * 0.75)} 0 L ${f(x * 0.75)} 0`
}
