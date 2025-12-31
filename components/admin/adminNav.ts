import {
  LayoutDashboard,
  Building2,
  Users,
  LifeBuoy,
  Shield,
  Activity,
  Sliders,
} from 'lucide-react'

export const adminNavItems = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/tenants', label: 'Tenants', icon: Building2 },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/support', label: 'Support', icon: LifeBuoy },
  { href: '/admin/audit', label: 'Audit & Security', icon: Shield },
  { href: '/admin/ops', label: 'Ops', icon: Activity },
  { href: '/admin/config', label: 'Config', icon: Sliders },
]
