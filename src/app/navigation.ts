import {
  ArrowLeftRight,
  Bookmark,
  LayoutDashboard,
  Settings,
  Target,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { t } from '../lib/i18n'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Small counter shown on the right side of the item. */
  badge?: string
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export const navSections: NavSection[] = [
  {
    label: t('shell.navMain'),
    items: [
      { to: '/', label: t('shell.dashboard'), icon: LayoutDashboard },
      { to: '/operations', label: t('shell.operations'), icon: ArrowLeftRight },
      { to: '/budget', label: t('shell.budget'), icon: Wallet },
      { to: '/goals', label: t('shell.goals'), icon: Target },
      { to: '/saved', label: t('shell.saved'), icon: Bookmark },
    ],
  },
  {
    label: t('shell.navManage'),
    items: [
      { to: '/stats', label: t('shell.stats'), icon: TrendingUp },
      { to: '/settings', label: t('shell.settings'), icon: Settings },
    ],
  },
]

export const flatNavItems: NavItem[] = navSections.flatMap((section) => section.items)

export function findNavItem(pathname: string): NavItem | undefined {
  return flatNavItems.find((item) => item.to === pathname)
}
