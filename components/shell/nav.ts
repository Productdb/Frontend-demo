import {
  LayoutDashboard,
  Inbox,
  Boxes,
  Sparkles,
  BadgeCheck,
  Network,
  FileText,
  Code2,
  Shield,
  Settings,
  Tags,
} from 'lucide-react'

export const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/inbox', label: 'Actie-inbox', icon: Inbox },
  { href: '/products', label: 'Producten', icon: Boxes },
  { href: '/quality', label: 'Quality center', icon: Sparkles },
  { href: '/compliance', label: 'Compliance & DPP', icon: BadgeCheck },
  { href: '/partners', label: 'Partners', icon: Network },
  { href: '/pricing', label: 'Prijzen', icon: Tags },
  { href: '/documents', label: 'Documenten', icon: FileText },
  { href: '/developers', label: 'Developers', icon: Code2 },
  { href: '/audit', label: 'Audit & security', icon: Shield },
  { href: '/settings', label: 'Instellingen', icon: Settings },
] as const
