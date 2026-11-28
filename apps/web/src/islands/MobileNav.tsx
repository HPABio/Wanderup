import { useState } from 'react'
import { CalendarCheck, ChevronDown, Menu, Phone } from 'lucide-react'
import type { NavItem, Phone as PhoneT } from '@wanderup/content/types'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Props {
  nav: NavItem[]
  phone: PhoneT
  emergencyPhone: PhoneT
  currentPath: string
}

export default function MobileNav({ nav, phone, emergencyPhone, currentPath }: Props) {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(() => {
    const parent = nav.find((n) => n.children?.some((c) => currentPath.startsWith(c.href) && c.href !== '/'))
    return parent?.label ?? null
  })

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="lg:hidden" aria-label="Menü öffnen">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-sm overflow-y-auto bg-papier p-0">
        <SheetHeader className="border-b border-linie px-5 py-4 text-left">
          <SheetTitle className="font-display text-lg">Menü</SheetTitle>
          <SheetDescription className="sr-only">Hauptnavigation der Website</SheetDescription>
        </SheetHeader>
        <nav aria-label="Hauptnavigation" className="px-3 py-3">
          <ul className="flex flex-col">
            {nav.map((item) => {
              const hasChildren = (item.children?.length ?? 0) > 0
              const isOpen = expanded === item.label
              if (!hasChildren) {
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={currentPath === item.href ? 'page' : undefined}
                      className="flex min-h-12 items-center rounded-lg px-3 text-lg font-semibold text-tiefsee no-underline hover:bg-nebel aria-[current=page]:text-kittel"
                    >
                      {item.label}
                    </a>
                  </li>
                )
              }
              const panelId = `m-${item.label}`
              return (
                <li key={item.href}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setExpanded(isOpen ? null : item.label)}
                    className="flex min-h-12 w-full items-center justify-between rounded-lg px-3 text-left text-lg font-semibold text-tiefsee hover:bg-nebel"
                  >
                    {item.label}
                    <ChevronDown aria-hidden="true" className={cn('size-5 transition-transform duration-150', isOpen && 'rotate-180')} />
                  </button>
                  <ul id={panelId} hidden={!isOpen} className="mb-2 ml-3 flex flex-col border-l border-linie pl-3">
                    {item.children!.map((c) => (
                      <li key={c.href + c.label}>
                        <a
                          href={c.href}
                          aria-current={currentPath === c.href ? 'page' : undefined}
                          className="flex min-h-11 items-center rounded-md px-2 text-base text-tiefsee no-underline hover:bg-nebel aria-[current=page]:font-semibold aria-[current=page]:text-kittel"
                        >
                          {c.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="flex flex-col gap-3 border-t border-linie px-5 py-5">
          <a href="/termin" className={cn(buttonVariants({ size: 'lg' }), 'no-underline')}>
            <CalendarCheck aria-hidden="true" />
            Termin buchen
          </a>
          <a href={`tel:${phone.e164}`} className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'no-underline')}>
            <Phone aria-hidden="true" />
            {phone.display} anrufen
          </a>
          <p className="pt-2 text-sm text-watt">
            Notdienst am Wochenende:{' '}
            <a href={`tel:${emergencyPhone.e164}`} className="font-semibold text-leuchtfeuer">
              {emergencyPhone.display}
            </a>
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
