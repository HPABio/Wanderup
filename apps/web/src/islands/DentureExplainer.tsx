/**
 * "Zahnersatz erklärt": crown, bridge, implant and prosthesis as short step-by-step stories,
 * drawn in the brand's line language. Tabs (roving arrow keys) + previous/next buttons.
 */
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const ink = '#1d3a5f'
const brick = '#941a15'
const sand = '#ece5d5'

/** a simple tooth (crown + two roots) in local coords, 100×140 */
const Tooth = ({ x = 0, ground = false, fill = '#fff' }: { x?: number; ground?: boolean; fill?: string }) => (
  <g transform={`translate(${x} 0)`}>
    <path
      d={
        ground
          ? 'M28 52 C28 44 34 40 50 40 C66 40 72 44 72 52 L74 70 C76 86 70 100 66 128 C64 136 58 136 57 128 L52 96 L48 96 L43 128 C42 136 36 136 34 128 C30 100 24 86 26 70 Z'
          : 'M20 40 C20 22 34 16 50 16 C66 16 80 22 80 40 C80 56 76 64 74 70 C76 86 70 100 66 128 C64 136 58 136 57 128 L52 96 L48 96 L43 128 C42 136 36 136 34 128 C30 100 24 86 26 70 C24 64 20 56 20 40 Z'
      }
      fill={fill}
      stroke={ink}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  </g>
)
const Gum = () => <path d="M-10 78 C 40 70, 90 86, 140 78 S 240 70, 300 80 L300 150 L-10 150 Z" fill={sand} opacity={0.9} />
const Cap = ({ x = 0 }: { x?: number }) => (
  <path
    transform={`translate(${x} 0)`}
    d="M22 46 C20 26 34 14 50 14 C66 14 80 26 78 46 C78 56 76 62 74 70 L26 70 C24 62 22 56 22 46 Z"
    fill="#fff"
    stroke={brick}
    strokeWidth={3}
    strokeLinejoin="round"
  />
)
const Screw = ({ x = 0, abutment = false }: { x?: number; abutment?: boolean }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M40 84 L60 84 L58 132 L50 140 L42 132 Z" fill="#cfd6dd" stroke={ink} strokeWidth={2.5} />
    {[92, 102, 112, 122].map((y) => (
      <path key={y} d={`M41 ${y} L59 ${y - 4}`} stroke={ink} strokeWidth={1.5} />
    ))}
    {abutment && <path d="M43 62 L57 62 L59 84 L41 84 Z" fill="#cfd6dd" stroke={ink} strokeWidth={2.5} />}
  </g>
)

interface Step {
  title: string
  text: string
  art: ReactNode
}
interface Story {
  id: string
  label: string
  summary: string
  link: { href: string; label: string }
  steps: Step[]
}

const stories: Story[] = [
  {
    id: 'krone',
    label: 'Krone',
    summary: 'Für einen stark geschädigten, aber erhaltungswürdigen Zahn.',
    link: { href: '/leistungen/zahnersatz', label: 'Mehr zu Kronen und Brücken' },
    steps: [
      { title: 'Befund und Beratung', text: 'Der Zahn ist durch Karies oder einen Bruch stark geschwächt. Wir besprechen Material und Kosten und erstellen einen Heil- und Kostenplan.', art: <><Gum /><Tooth x={100} fill={sand} /></> },
      { title: 'Zahn vorbereiten', text: 'Unter Betäubung wird der Zahn rundum etwas beschliffen, damit die Krone Platz hat.', art: <><Gum /><Tooth x={100} ground /></> },
      { title: 'Abformung oder Scan', text: 'Mit CEREC nehmen wir den Zahn mit einer kleinen Kamera auf – oft ganz ohne Abdrucklöffel.', art: <><Gum /><Tooth x={100} ground /><rect x={170} y={10} width={60} height={22} rx={6} fill="none" stroke={ink} strokeWidth={2.5} /><path d="M170 21 L150 30" stroke={ink} strokeWidth={2.5} /></> },
      { title: 'Krone einsetzen', text: 'Die Krone aus unserem Labor wird angepasst und fest eingesetzt. Farbe und Form stimmen wir vorher mit Ihnen ab.', art: <><Gum /><Tooth x={100} ground /><Cap x={100} /></> },
    ],
  },
  {
    id: 'bruecke',
    label: 'Brücke',
    summary: 'Schließt eine Lücke, indem sie sich an den Nachbarzähnen festhält.',
    link: { href: '/leistungen/zahnersatz', label: 'Mehr zu Kronen und Brücken' },
    steps: [
      { title: 'Eine Lücke', text: 'Ein Zahn fehlt. Die Nachbarzähne können kippen, der Biss verändert sich.', art: <><Gum /><Tooth x={20} /><Tooth x={180} /></> },
      { title: 'Pfeilerzähne vorbereiten', text: 'Die beiden Nachbarzähne werden beschliffen. Sie tragen später die Brücke.', art: <><Gum /><Tooth x={20} ground /><Tooth x={180} ground /></> },
      { title: 'Brücke einsetzen', text: 'Die Brücke besteht aus zwei Kronen und einem Ersatzzahn dazwischen – aus einem Stück gefertigt.', art: <><Gum /><Tooth x={20} ground /><Tooth x={180} ground /><path d="M42 46 C40 26 54 14 70 14 L230 14 C246 14 260 26 258 46 C258 56 256 62 254 70 L46 70 C44 62 42 56 42 46 Z" fill="#fff" stroke={brick} strokeWidth={3} /><path d="M110 70 C120 92 180 92 190 70" fill="none" stroke={brick} strokeWidth={3} /></> },
    ],
  },
  {
    id: 'implantat',
    label: 'Implantat',
    summary: 'Eine künstliche Zahnwurzel, auf der eine Krone sitzt.',
    link: { href: '/leistungen/zahnimplantat', label: 'Mehr zu Implantaten' },
    steps: [
      { title: 'Planung', text: 'Mit Röntgenbildern prüfen wir, ob genug Knochen vorhanden ist, und planen die Position.', art: <><Gum /><Tooth x={20} /><Tooth x={180} /><path d="M150 90 L150 140" stroke={ink} strokeWidth={2} strokeDasharray="5 5" /></> },
      { title: 'Implantat einsetzen', text: 'Unter örtlicher Betäubung wird das Implantat aus Titan oder Keramik in den Kiefer eingebracht.', art: <><Gum /><Tooth x={20} /><Tooth x={180} /><Screw x={100} /></> },
      { title: 'Einheilen', text: 'Einige Wochen bis Monate wächst das Implantat fest mit dem Knochen zusammen.', art: <><Gum /><Tooth x={20} /><Tooth x={180} /><Screw x={100} abutment /></> },
      { title: 'Krone aufsetzen', text: 'Zum Schluss setzen wir die Krone aus unserem Labor auf. Sie fühlt sich an wie ein eigener Zahn.', art: <><Gum /><Tooth x={20} /><Tooth x={180} /><Screw x={100} abutment /><Cap x={100} /></> },
    ],
  },
  {
    id: 'prothese',
    label: 'Prothese',
    summary: 'Herausnehmbarer Ersatz für mehrere oder alle Zähne – zum Beispiel als Gutowski-Prothese.',
    link: { href: '/leistungen/gutowski-prothesen', label: 'Mehr zu Gutowski-Prothesen' },
    steps: [
      { title: 'Abformung', text: 'Wir formen den Kiefer genau ab – bei der Gutowski-Methode in mehreren Schritten, auch mit den Bewegungen von Wangen und Zunge.', art: <><path d="M10 100 C 60 70, 240 70, 290 100 L290 140 L10 140 Z" fill={sand} stroke={ink} strokeWidth={2.5} /></> },
      { title: 'Anprobe', text: 'Eine Wachsaufstellung zeigt Biss, Zahnform und Farbe. Sie sagen uns, was sich gut anfühlt.', art: <><path d="M10 100 C 60 70, 240 70, 290 100 L290 140 L10 140 Z" fill={sand} stroke={ink} strokeWidth={2.5} />{[40, 90, 140, 190, 240].map((x) => <rect key={x} x={x} y={44} width={34} height={40} rx={10} fill="#fff" stroke={ink} strokeWidth={2.5} strokeDasharray="4 3" />)}</> },
      { title: 'Fertigstellen und anpassen', text: 'Die Prothese entsteht in unserem Labor. Druckstellen passen wir in der Regel noch am selben Tag an.', art: <><path d="M10 100 C 60 70, 240 70, 290 100 L290 140 L10 140 Z" fill={sand} stroke={ink} strokeWidth={2.5} /><path d="M24 96 C 70 66, 230 66, 276 96 L276 106 C 230 82, 70 82, 24 106 Z" fill="#f6c9c4" stroke={brick} strokeWidth={2.5} />{[40, 90, 140, 190, 240].map((x) => <rect key={x} x={x} y={44} width={34} height={40} rx={10} fill="#fff" stroke={brick} strokeWidth={2.5} />)}</> },
    ],
  },
]

export default function DentureExplainer() {
  const [active, setActive] = useState(0)
  const [step, setStep] = useState(0)
  const reduce = useReducedMotion()
  const story = stories[active]
  const current = story.steps[step]

  const selectTab = (i: number) => {
    setActive(i)
    setStep(0)
  }
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null
    if (e.key === 'ArrowRight') next = (i + 1) % stories.length
    if (e.key === 'ArrowLeft') next = (i - 1 + stories.length) % stories.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = stories.length - 1
    if (next === null) return
    e.preventDefault()
    selectTab(next)
    document.getElementById(`tab-${stories[next].id}`)?.focus()
  }

  return (
    <div>
      <div role="tablist" aria-label="Arten von Zahnersatz" className="flex flex-wrap gap-2">
        {stories.map((s, i) => (
          <button
            key={s.id}
            id={`tab-${s.id}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`panel-${s.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => selectTab(i)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={cn(
              'h-11 rounded-full border px-5 font-semibold transition-colors duration-150',
              i === active ? 'border-kittel bg-kittel text-papier' : 'border-kittel/30 text-kittel hover:border-kittel',
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div id={`panel-${story.id}`} role="tabpanel" aria-labelledby={`tab-${story.id}`} className="mt-8 grid gap-8 rounded-2xl border border-linie p-6 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="rounded-xl bg-nebel p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.svg
              key={`${story.id}-${step}`}
              viewBox="0 0 300 150"
              className="w-full"
              role="img"
              aria-label={`Illustration: ${current.title}`}
              initial={{ opacity: 0, scale: reduce ? 1 : 0.98 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.2 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              {current.art}
            </motion.svg>
          </AnimatePresence>
        </div>
        <div>
          <p className="text-sm text-watt">{story.summary}</p>
          <p className="mt-4 text-sm font-semibold text-kittel" aria-live="polite">
            Schritt {step + 1} von {story.steps.length}
          </p>
          <h3 className="mt-1 text-xl">{current.title}</h3>
          <p className="mt-3 text-tiefsee">{current.text}</p>
          <div className="mt-6 flex items-center gap-3">
            <Button variant="outline" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
              <ArrowLeft aria-hidden="true" />
              Zurück
            </Button>
            <Button onClick={() => setStep((s) => s + 1)} disabled={step === story.steps.length - 1}>
              Weiter
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
          <a href={story.link.href} className="mt-6 inline-block font-semibold text-kittel">
            {story.link.label}
          </a>
        </div>
      </div>
    </div>
  )
}
