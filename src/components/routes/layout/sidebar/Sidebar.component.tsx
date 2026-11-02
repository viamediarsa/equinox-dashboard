import { Link } from 'react-router'
import { LogOut, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { NavItem } from '@/containers/routes/layout/Layout.helper'
import type { ThemeMode } from '@/redux/types/Theme.type'
import Logo from './Logo.component'

type SidebarProps = {
	navItems: NavItem[]
	pathname: string
	alertCount: number
	themeMode: ThemeMode
	adminLabel: string
	logoutUrl: string
	onThemeToggle: () => void
}

const isActivePath = (href: string, pathname: string) =>
	href === '/' ? pathname === '/' : pathname.startsWith(href)

function Sidebar({
	navItems,
	pathname,
	alertCount,
	themeMode,
	adminLabel,
	logoutUrl,
	onThemeToggle,
}: SidebarProps) {
	const ThemeIcon = themeMode === 'dark' ? Sun : Moon

	return (
		<div className="flex h-full flex-col bg-sidebar px-3 py-5 text-sidebar-foreground">
			<div className="px-2">
				<Logo />
			</div>

			<nav aria-label="Main" className="mt-7 flex flex-col gap-1">
				{navItems.map(item => {
					const isActive = isActivePath(item.href, pathname)
					const Icon = item.icon

					return (
						<Link
							key={item.href}
							to={item.href}
							aria-current={isActive ? 'page' : undefined}
							className={cn(
								'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
								isActive
									? 'bg-sidebar-accent text-sidebar-accent-foreground'
									: 'hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
							)}
						>
							<Icon className="size-4" aria-hidden />
							<span className="flex-1">{item.label}</span>
							{item.href === '/alerts' && alertCount > 0 && (
								<span className="rounded-full bg-critical px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold text-white">
									{alertCount}
								</span>
							)}
						</Link>
					)
				})}
			</nav>

			<div className="mt-auto space-y-3 px-1">
				<button
					type="button"
					onClick={onThemeToggle}
					className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
				>
					<ThemeIcon className="size-4" aria-hidden />
					{themeMode === 'dark' ? 'Light mode' : 'Dark mode'}
				</button>
				<a
					href={logoutUrl}
					className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
				>
					<LogOut className="size-4" aria-hidden />
					Log out
				</a>
				<p className="px-2 text-xs text-sidebar-foreground/70">{adminLabel}</p>
			</div>
		</div>
	)
}

export default Sidebar
