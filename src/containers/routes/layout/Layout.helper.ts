import {
	Bell,
	LayoutGrid,
	Megaphone,
	MessageSquareText,
	Palette,
	Settings,
	Smartphone,
	Users,
} from 'lucide-react'
import type { AuthUser } from '@/redux/types/Auth.type'
import { TENANT } from '@/utils/Tenant'

export type NavItem = {
	href: string
	label: string
	icon: typeof LayoutGrid
}

export const navItems: NavItem[] = [
	{ href: '/', label: 'Dashboard', icon: LayoutGrid },
	{ href: '/partners', label: 'Partners', icon: Users },
	{ href: '/campaigns', label: 'Campaigns', icon: Megaphone },
	{ href: '/templates', label: 'Templates', icon: MessageSquareText },
	{ href: '/content', label: 'Content', icon: Palette },
	{ href: '/msisdn', label: 'MSISDN lookup', icon: Smartphone },
	{ href: '/alerts', label: 'Alerts', icon: Bell },
	{ href: '/settings', label: 'Settings', icon: Settings },
]

export const getAdminLabel = (user: AuthUser | null) =>
	user ? `${user.name} ${user.surname}`.trim() || user.email : `${TENANT.name} admin`
