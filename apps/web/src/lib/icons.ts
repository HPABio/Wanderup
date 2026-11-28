/**
 * Icons that editors can pick in the CMS (by name). Keeping an explicit allow-list
 * keeps the client bundle small (no dynamic import of the whole icon set).
 */
import {
  BellRing,
  Calculator,
  CalendarCheck,
  CircleHelp,
  ClipboardCheck,
  FileCheck2,
  Languages,
  MessagesSquare,
  PhoneCall,
  Smile,
  Sparkle,
  UserRoundPlus,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export const icons: Record<string, LucideIcon> = {
  BellRing,
  Calculator,
  CalendarCheck,
  ClipboardCheck,
  FileCheck2,
  Languages,
  MessagesSquare,
  PhoneCall,
  Smile,
  Sparkle,
  UserRoundPlus,
  Zap,
}

export const iconNames = Object.keys(icons)

export function iconFor(name?: string): LucideIcon {
  return (name && icons[name]) || CircleHelp
}
